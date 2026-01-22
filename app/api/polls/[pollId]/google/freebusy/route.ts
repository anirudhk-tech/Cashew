import { NextRequest, NextResponse } from "next/server";

import { rateLimit } from "@/lib/rateLimit";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ pollId: string }> }
) {
  await context.params;
  const limit = rateLimit({
    request,
    keyPrefix: "polls:freebusy",
    limit: 30,
    windowMs: 5 * 60 * 1000,
  });

  if (!limit.ok) {
    return NextResponse.json(
      { error: "rate_limited", resetAt: limit.resetAt },
      { status: 429 }
    );
  }

  return NextResponse.json(
    { error: "not_implemented" },
    { status: 501 }
  );
}
