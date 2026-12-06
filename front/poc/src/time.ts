// The back serves passes as "7h05" or "1j02h10" (days prefix past midnight).

export function parsePass(s: string): number | null {
  const m = /^(?:(\d+)j)?(\d{1,2})h(\d{2})$/.exec(s);
  if (!m) return null;
  return Number(m[1] ?? 0) * 1440 + Number(m[2]) * 60 + Number(m[3]);
}

/** Minutes since midnight, Toulouse time. */
export function nowMinutes(date = new Date()): number {
  const parts = new Intl.DateTimeFormat("fr-FR", {
    timeZone: "Europe/Paris",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0);
  return get("hour") * 60 + get("minute");
}

export function countdown(mins: number): string {
  if (mins <= 0) return "À l'approche";
  if (mins < 60) return `${mins} min`;
  return `${Math.floor(mins / 60)} h ${String(mins % 60).padStart(2, "0")}`;
}
