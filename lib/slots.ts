export type TimeSlot = {
  start: Date;
  end: Date;
};

export function buildSlots({
  start,
  end,
  slotMinutes,
}: {
  start: Date;
  end: Date;
  slotMinutes: number;
}) {
  const slots: TimeSlot[] = [];
  const slotMs = slotMinutes * 60 * 1000;
  let cursor = start.getTime();
  const endMs = end.getTime();

  while (cursor + slotMs <= endMs) {
    const slotStart = new Date(cursor);
    const slotEnd = new Date(cursor + slotMs);
    slots.push({ start: slotStart, end: slotEnd });
    cursor += slotMs;
  }

  return slots;
}
