import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rateLimit";

const availabilitySchema = z.object({
  name: z.string().min(1).max(100),
  email: z.string().email().optional(),
  selectedSlots: z
    .array(
      z.object({
        start: z.string().datetime(),
        end: z.string().datetime(),
      })
    )
    .min(1)
    .max(2000),
});

function parseDate(value: string) {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }
  return parsed;
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ pollId: string }> }
) {
  const { pollId } = await context.params;
  const limit = rateLimit({
    request,
    keyPrefix: "polls:availability",
    limit: 60,
    windowMs: 5 * 60 * 1000,
  });

  if (!limit.ok) {
    return NextResponse.json(
      { error: "rate_limited", resetAt: limit.resetAt },
      { status: 429 }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = availabilitySchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "invalid_input", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const poll = await prisma.poll.findUnique({
    where: { id: pollId },
  });

  if (!poll) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  const parsedSlots = parsed.data.selectedSlots.map((slot) => ({
    start: parseDate(slot.start),
    end: parseDate(slot.end),
  }));

  if (parsedSlots.some((slot) => !slot.start || !slot.end)) {
    return NextResponse.json(
      { error: "invalid_slots" },
      { status: 400 }
    );
  }

  const slotMs = poll.slotMinutes * 60 * 1000;
  const outOfRange = parsedSlots.some((slot) => {
    if (!slot.start || !slot.end) return true;
    if (slot.end <= slot.start) return true;
    if (slot.end.getTime() - slot.start.getTime() !== slotMs) return true;
    if (slot.start < poll.dateStart || slot.end > poll.dateEnd) return true;
    return false;
  });

  if (outOfRange) {
    return NextResponse.json(
      { error: "invalid_slots" },
      { status: 400 }
    );
  }

  const email = parsed.data.email?.toLowerCase() ?? null;

  await prisma.$transaction([
    prisma.availability.deleteMany({
      where: {
        pollId: poll.id,
        name: parsed.data.name,
        email,
      },
    }),
    prisma.availability.create({
      data: {
        pollId: poll.id,
        name: parsed.data.name,
        email,
        slots: {
          create: parsedSlots.map((slot) => ({
            pollId: poll.id,
            start: slot.start as Date,
            end: slot.end as Date,
          })),
        },
      },
    }),
  ]);

  const counts = await prisma.availabilitySlot.groupBy({
    by: ["start", "end"],
    where: { pollId: poll.id },
    _count: { _all: true },
  });

  type AvailabilityCount = {
    start: Date;
    end: Date;
    _count: { _all: number };
  };

  return NextResponse.json({
    success: true,
    counts: counts.map((entry: AvailabilityCount) => ({
      start: entry.start.toISOString(),
      end: entry.end.toISOString(),
      count: entry._count._all,
    })),
  });
}
