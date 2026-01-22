import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rateLimit";

const createPollSchema = z.object({
  title: z.string().min(1).max(200),
  timezone: z.string().min(1).max(64),
  dateStart: z.string().datetime(),
  dateEnd: z.string().datetime(),
  slotMinutes: z.number().int().min(5).max(240).optional(),
});

function parseDate(value: string) {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }
  return parsed;
}

export async function POST(request: NextRequest) {
  const limit = rateLimit({
    request,
    keyPrefix: "polls:create",
    limit: 30,
    windowMs: 5 * 60 * 1000,
  });

  if (!limit.ok) {
    return NextResponse.json(
      { error: "rate_limited", resetAt: limit.resetAt },
      { status: 429 }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = createPollSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "invalid_input", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const dateStart = parseDate(parsed.data.dateStart);
  const dateEnd = parseDate(parsed.data.dateEnd);

  if (!dateStart || !dateEnd || dateEnd <= dateStart) {
    return NextResponse.json(
      { error: "invalid_date_range" },
      { status: 400 }
    );
  }

  const poll = await prisma.poll.create({
    data: {
      title: parsed.data.title,
      timezone: parsed.data.timezone,
      dateStart,
      dateEnd,
      slotMinutes: parsed.data.slotMinutes ?? 15,
    },
  });

  return NextResponse.json({
    pollId: poll.id,
    poll: {
      id: poll.id,
      title: poll.title,
      timezone: poll.timezone,
      dateStart: poll.dateStart.toISOString(),
      dateEnd: poll.dateEnd.toISOString(),
      slotMinutes: poll.slotMinutes,
      createdAt: poll.createdAt.toISOString(),
    },
  });
}
