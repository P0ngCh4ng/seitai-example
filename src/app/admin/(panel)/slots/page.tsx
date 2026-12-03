import Link from "next/link";
import { db } from "@/lib/db";
import { toggleSlotBlock } from "@/app/actions/admin";
import { addDays, formatDate, formatTime, isDateString, jstDate, todayJst } from "@/lib/time";
import { Card } from "@/components/ui";
import { SlotForm } from "./slot-form";

export default async function SlotsPage({ searchParams }: PageProps<"/admin/slots">) {
  const sp = await searchParams;
  const today = todayJst();
  const date = isDateString(sp.date) ? sp.date : today;
  const [beds, slots] = await Promise.all([
    db.bed.findMany({ orderBy: { sortOrder: "asc" } }),
    db.slot.findMany({
      where: { startsAt: { gte: jstDate(date, "00:00"), lt: jstDate(addDays(date, 1), "00:00") } },
      include: { bed: true, reservations: { where: { status: "confirmed" }, include: { member: true } } },
      orderBy: [{ startsAt: "asc" }, { bed: { sortOrder: "asc" } }],
    }),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">枠管理</h1>
      <Card className="space-y-4">
        <h2 className="font-bold">枠をまとめて作る</h2>
        <SlotForm beds={beds.map((b) => ({ id: b.id, name: b.name }))} today={today} />
      </Card>

      <Card className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="font-bold">{formatDate(date)} の枠</h2>
          <div className="flex gap-2 text-sm">
            <Link className="rounded-md px-2 py-1 ring-1 ring-black/10" href={`/admin/slots?date=${addDays(date, -1)}`}>← 前日</Link>
            <Link className="rounded-md px-2 py-1 ring-1 ring-black/10" href={`/admin/slots?date=${today}`}>今日</Link>
            <Link className="rounded-md px-2 py-1 ring-1 ring-black/10" href={`/admin/slots?date=${addDays(date, 1)}`}>翌日 →</Link>
          </div>
        </div>
        {slots.length === 0 ? (
          <p className="text-sm text-gray-500">この日の枠はありません。</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="text-left text-gray-500">
              <tr><th className="py-2">時間</th><th>ベッド</th><th>コース</th><th>状態</th><th></th></tr>
            </thead>
            <tbody>
              {slots.map((s) => {
                const r = s.reservations[0];
                return (
                  <tr key={s.id} className="border-t border-black/5">
                    <td className="py-2">{formatTime(s.startsAt)}〜{formatTime(s.endsAt)}</td>
                    <td>{s.bed.name}</td>
                    <td>{s.course}分</td>
                    <td>
                      {r ? <span className="text-emerald-800">予約：{r.member.displayName}</span>
                        : s.isBlocked ? <span className="text-gray-500">ブロック中</span>
                        : <span className="text-gray-700">空き</span>}
                    </td>
                    <td className="text-right">
                      {!r && (
                        <form action={toggleSlotBlock}>
                          <input type="hidden" name="slotId" value={s.id} />
                          <button className="text-xs text-emerald-700 underline">
                            {s.isBlocked ? "ブロック解除" : "ブロック"}
                          </button>
                        </form>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}
