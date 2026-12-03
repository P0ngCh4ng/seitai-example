import Link from "next/link";
import { db } from "@/lib/db";
import { adminCancelReservation } from "@/app/actions/admin";
import { addDays, formatDate, formatTime, isDateString, jstDate, todayJst } from "@/lib/time";
import { Card } from "@/components/ui";

export default async function ReservationsPage({ searchParams }: PageProps<"/admin/reservations">) {
  const sp = await searchParams;
  const today = todayJst();
  const from = isDateString(sp.from) ? sp.from : today;
  const to = isDateString(sp.to) && sp.to >= from ? sp.to : addDays(from, 6);
  const bedId = typeof sp.bed === "string" && sp.bed ? sp.bed : undefined;
  const showCanceled = sp.canceled === "1";

  const [beds, reservations] = await Promise.all([
    db.bed.findMany({ orderBy: { sortOrder: "asc" } }),
    db.reservation.findMany({
      where: {
        ...(showCanceled ? {} : { status: "confirmed" as const }),
        slot: { startsAt: { gte: jstDate(from, "00:00"), lt: jstDate(addDays(to, 1), "00:00") }, ...(bedId ? { bedId } : {}) },
      },
      include: { slot: { include: { bed: true } }, member: { include: { plan: true } } },
      orderBy: { slot: { startsAt: "asc" } },
    }),
  ]);
  const now = new Date();
  const input = "rounded-lg border border-black/15 px-3 py-2 text-sm";

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">予約一覧</h1>
      <Card>
        <form className="flex flex-wrap items-end gap-3 text-sm">
          <label className="space-y-1"><span className="block">開始日</span><input type="date" name="from" defaultValue={from} className={input} /></label>
          <label className="space-y-1"><span className="block">終了日</span><input type="date" name="to" defaultValue={to} className={input} /></label>
          <label className="space-y-1">
            <span className="block">ベッド</span>
            <select name="bed" defaultValue={bedId ?? ""} className={input}>
              <option value="">すべて</option>
              {beds.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </label>
          <label className="flex items-center gap-1.5 pb-2"><input type="checkbox" name="canceled" value="1" defaultChecked={showCanceled} /> 取消済みも表示</label>
          <button className="rounded-lg bg-emerald-700 px-4 py-2 font-semibold text-white">絞り込む</button>
        </form>
      </Card>

      <Card className="overflow-x-auto">
        <p className="mb-3 text-sm text-gray-500">{reservations.length}件</p>
        <table className="w-full min-w-[640px] text-sm">
          <thead className="text-left text-gray-500">
            <tr><th className="py-2">日時</th><th>ベッド</th><th>会員</th><th>プラン</th><th>状態</th><th></th></tr>
          </thead>
          <tbody>
            {reservations.map((r) => (
              <tr key={r.id} className="border-t border-black/5">
                <td className="py-2">{formatDate(r.slot.startsAt)} {formatTime(r.slot.startsAt)}</td>
                <td>{r.slot.bed.name}</td>
                <td><Link className="text-emerald-700 underline" href={`/admin/members?q=${encodeURIComponent(r.member.displayName)}`}>{r.member.displayName}</Link></td>
                <td>{r.member.plan?.name ?? "－"}</td>
                <td>{r.status === "confirmed" ? "確定" : "取消"}</td>
                <td className="text-right">
                  {r.status === "confirmed" && r.slot.startsAt > now && (
                    <form action={adminCancelReservation}>
                      <input type="hidden" name="reservationId" value={r.id} />
                      <button className="text-xs text-red-700 underline">取り消す</button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
