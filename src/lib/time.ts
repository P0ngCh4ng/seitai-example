// DBにはUTCで保存し、画面と入力は日本時間で扱う
const TZ = "Asia/Tokyo";

export function jstDate(date: string, time: string): Date {
  return new Date(`${date}T${time}:00+09:00`);
}

/** 日本時間の YYYY-MM-DD */
export function toJstDateString(d: Date): string {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: TZ }).format(d);
}

export function todayJst(): string {
  return toJstDateString(new Date());
}

export function addDays(date: string, days: number): string {
  const d = jstDate(date, "00:00");
  d.setUTCDate(d.getUTCDate() + days);
  return toJstDateString(d);
}

export function formatTime(d: Date): string {
  return new Intl.DateTimeFormat("ja-JP", { timeZone: TZ, hour: "2-digit", minute: "2-digit" }).format(d);
}

export function formatDate(d: Date | string): string {
  const v = typeof d === "string" ? jstDate(d, "00:00") : d;
  return new Intl.DateTimeFormat("ja-JP", { timeZone: TZ, month: "numeric", day: "numeric", weekday: "short" }).format(v);
}

export function formatDateTime(d: Date): string {
  return `${formatDate(d)} ${formatTime(d)}`;
}

/** 日本時間で、その日時が属する月の初日と翌月初日（UTCのDate） */
export function jstMonthRange(d: Date): { start: Date; end: Date } {
  const [y, m] = toJstDateString(d).split("-").map(Number);
  const start = jstDate(`${y}-${String(m).padStart(2, "0")}-01`, "00:00");
  const ny = m === 12 ? y + 1 : y;
  const nm = m === 12 ? 1 : m + 1;
  const end = jstDate(`${ny}-${String(nm).padStart(2, "0")}-01`, "00:00");
  return { start, end };
}

export function isDateString(v: unknown): v is string {
  return typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);
}

export function yen(n: number): string {
  return `${n.toLocaleString("ja-JP")}円`;
}
