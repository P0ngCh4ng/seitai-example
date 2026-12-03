import Link from "next/link";
import { db } from "@/lib/db";
import { addDays, formatTime, jstDate, todayJst } from "@/lib/time";
import { Card } from "@/components/ui";

export default async function Dashboard() {
  const today = todayJst();
  const [todays, plans, pastDue, activeTotal] = await Promise.all([
    db.reservation.findMany({
      where: { status: "confirmed", slot: { startsAt: { gte: jstDate(today, "00:00"), lt: jstDate(addDays(today, 1), "00:00") } } },
      include: { slot: { include: { bed: true } }, member: true },
      orderBy: { slot: { startsAt: "asc" } },
    }),
    db.plan.findMany({
      orderBy: { sortOrder: "asc" },
      include: { _count: { select: { members: { where: { status: { in: ["active", "past_due"] } } } } } },
    }),
    db.member.count({ where: { status: "past_due" } }),
    db.member.count({ where: { status: { in: ["active", "past_due"] } } }),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">ダッシュボード</h1>
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <p className="text-sm text-gray-500">今日の予約</p>
          <p className="mt-1 text-3xl font-bold">{todays.length}<span className="text-base font-normal"> 件</span></p>
        </Card>
        <Card>
          <p className="text-sm text-gray-500">契約中の会員</p>
          <p className="mt-1 text-3xl font-bold">{activeTotal}<span className="text-base font-normal"> 人</span></p>
        </Card>
        <Card>
          <p className="text-sm text-gray-500">未払い（予約ロック中）</p>
          <p className={`mt-1 text-3xl font-bold ${pastDue > 0 ? "text-amber-700" : ""}`}>
            {pastDue}<span className="text-base font-normal"> 人</span>
          </p>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="space-y-3">
          <h2 className="font-bold">今日の予約</h2>
          {todays.length === 0 ? (
            <p className="text-sm text-gray-500">今日の予約はありません。</p>
          ) : (
            <ul className="divide-y divide-black/5 text-sm">
              {todays.map((r) => (
                <li key={r.id} className="flex justify-between py-2">
                  <span>{formatTime(r.slot.startsAt)} {r.slot.bed.name}</span>
                  <span>{r.member.displayName}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card className="space-y-3">
          <h2 className="font-bold">プラン別の会員数</h2>
          <table className="w-full text-sm">
            <tbody>
              {plans.map((p) => (
                <tr key={p.id} className="border-t border-black/5 first:border-0">
                  <td className="py-2">{p.name}</td>
                  <td className="py-2 text-right font-semibold">{p._count.members} 人</td>
                </tr>
              ))}
            </tbody>
          </table>
          <Link href="/admin/members" className="text-sm text-emerald-700 underline">会員一覧へ</Link>
        </Card>
      </div>
    </div>
  );
}
