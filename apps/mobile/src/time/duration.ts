// Time limits as people say them: "5 días", "72 horas", "20 minutos".
type Unit = "day" | "hour" | "minute";

export function splitDuration(minutes: number): { unit: Unit; count: number } {
  const whole = Math.max(1, Math.ceil(minutes));
  // 72 hours reads better than 3 days in the rules, so days start at 4.
  if (whole >= 4 * 1440) return { unit: "day", count: Math.floor(whole / 1440) };
  if (whole >= 60) return { unit: "hour", count: Math.floor(whole / 60) };
  return { unit: "minute", count: whole };
}

/** Minutes from now until a deadline in seconds since 1970; 0 when it passed. */
export function minutesLeft(deadline: number, now = Date.now()): number {
  return Math.max(0, (deadline * 1000 - now) / 60_000);
}

/** "04:07" for a countdown in seconds. */
export function clock(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}
