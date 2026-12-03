import { addDays, jstDate } from "./time";

export type SlotPlanInput = {
  from: string; // YYYY-MM-DD（日本時間）
  to: string;
  bedIds: string[];
  openTime: string; // HH:MM
  closeTime: string; // HH:MM（最後の枠がこの時刻までに終わる）
  course: number; // 分
  closedWeekdays: number[]; // 0=日 … 6=土
};

/** 期間・ベッド・営業時間から作る枠の一覧を組み立てる（DBには書かない） */
export function planSlots(input: SlotPlanInput) {
  const slots: { bedId: string; startsAt: Date; endsAt: Date; course: number }[] = [];
  for (let date = input.from; date <= input.to; date = addDays(date, 1)) {
    const weekday = jstDate(date, "12:00").getUTCDay();
    if (input.closedWeekdays.includes(weekday)) continue;
    const close = jstDate(date, input.closeTime).getTime();
    for (let t = jstDate(date, input.openTime).getTime(); t + input.course * 60_000 <= close; t += input.course * 60_000) {
      for (const bedId of input.bedIds) {
        slots.push({ bedId, startsAt: new Date(t), endsAt: new Date(t + input.course * 60_000), course: input.course });
      }
    }
  }
  return slots;
}
