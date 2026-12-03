import Link from "next/link";
import { db } from "@/lib/db";
import { getMember } from "@/lib/session";
import { addDays, formatDate, formatTime, isDateString, jstDate, todayJst } from "@/lib/time";
import { Notice } from "@/components/ui";

export default async function ReservePage({ searchParams }: PageProps<"/reserve">) {
  const sp = await searchParams;
  const today = todayJst();
  const lastDay = addDays(today, 13);
  const date = isDateString(sp.date) && sp.date >= today && sp.date <= lastDay ? sp.date : today;

  const [member, beds, slots] = await Promise.all([
    getMember(),
    db.bed.findMany({ orderBy: { sortOrder: "asc" } }),
    db.slot.findMany({
      where: { startsAt: { gte: jstDate(date, "00:00"), lt: jstDate(addDays(date, 1), "00:00") } },
      include: { reservations: { where: { status: "confirmed" }, select: { memberId: true } } },
      orderBy: { startsAt: "asc" },
    }),
  ]);

  const now = new Date();
  const times = [...new Set(slots.map((s) => s.startsAt.getTime()))].sort((a, b) => a - b);
  const days = Array.from({ length: 14 }, (_, i) => addDays(today, i));

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-bold">空き状況</h1>
      {member?.status === "past_due" && (
        <Notice tone="warning">お支払いが確認できないため、新しい予約はできません。マイページからお支払い情報を更新してください。</Notice>
      )}

      <div className="flex gap-2 overflow-x-auto pb-1">
        {days.map((d) => (
          <Link
            key={d}
            href={`/reserve?date=${d}`}
            className={`shrink-0 rounded-lg px-3 py-2 text-sm ring-1 ${
              d === date ? "bg-emerald-700 text-white ring-emerald-700" : "bg-white ring-black/10 hover:bg-emerald-50"
            }`}
          >
            {formatDate(d)}
          </Link>
        ))}
      </div>

      {times.length === 0 ? (
        <Notice>この日は予約枠がありません（定休日など）。</Notice>
      ) : (
        <div className="overflow-hidden rounded-xl bg-white ring-1 ring-black/5">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="py-2 px-3 text-left font-medium">時間</th>
                {beds.map((b) => (
                  <th key={b.id} className="py-2 px-3 font-medium">{b.name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {times.map((t) => (
                <tr key={t} className="border-t border-black/5">
                  <td className="py-2 px-3 whitespace-nowrap">{formatTime(new Date(t))}</td>
                  {beds.map((b) => {
                    const slot = slots.find((s) => s.bedId === b.id && s.startsAt.getTime() === t);
                    if (!slot) return <td key={b.id} className="text-center text-gray-300">－</td>;
                    const mine = !!member && slot.reservations.some((r) => r.memberId === member.id);
                    const open = !slot.isBlocked && slot.reservations.length === 0 && slot.startsAt > now;
                    return (
                      <td key={b.id} className="p-1.5 text-center">
                        {mine ? (
                          <span className="block rounded-md bg-emerald-100 py-1.5 text-xs font-semibold text-emerald-800">ご予約済み</span>
                        ) : open ? (
                          <Link
                            href={`/reserve/confirm?slot=${slot.id}`}
                            className="block rounded-md bg-emerald-50 py-1.5 font-semibold text-emerald-800 ring-1 ring-emerald-200 hover:bg-emerald-100"
                          >
                            ◯ {slot.course}分
                          </Link>
                        ) : (
                          <span className="block py-1.5 text-gray-400">×</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="text-xs text-gray-500">◯ を押すと予約内容の確認に進みます。</p>
    </div>
  );
}
