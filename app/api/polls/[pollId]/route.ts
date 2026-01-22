import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rateLimit";
import { buildSlots } from "@/lib/slots";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ pollId: string }> }
) {
  const { pollId } = await context.params;
  const limit = rateLimit({
    request,
    keyPrefix: "polls:get",
    limit: 120,
    windowMs: 5 * 60 * 1000,
  });

  if (!limit.ok) {
    return NextResponse.json(
      { error: "rate_limited", resetAt: limit.resetAt },
      { status: 429 }
    );
  }

  const poll = await prisma.poll.findUnique({
    where: { id: pollId },
  });

  if (!poll) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  const slots = buildSlots({
    start: poll.dateStart,
    end: poll.dateEnd,
    slotMinutes: poll.slotMinutes,
  }).map((slot) => ({
    start: slot.start.toISOString(),
    end: slot.end.toISOString(),
  }));

  return NextResponse.json({
    poll: {
      id: poll.id,
      title: poll.title,
      timezone: poll.timezone,
      dateStart: poll.dateStart.toISOString(),
      dateEnd: poll.dateEnd.toISOString(),
      slotMinutes: poll.slotMinutes,
    },
    slots,
  });
}
