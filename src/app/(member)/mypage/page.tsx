import { db } from "@/lib/db";
import { requireMember } from "@/lib/session";
import { formatDate, formatTime, jstMonthRange, yen } from "@/lib/time";
import { Button, Card, LinkButton, Notice, StatusBadge } from "@/components/ui";
import { cancelReservation, memberLogout } from "@/app/actions/member";

export default async function MyPage({ searchParams }: PageProps<"/mypage">) {
  const member = await requireMember();
  const sp = await searchParams;
  const now = new Date();
  const { start, end } = jstMonthRange(now);

  const [upcoming, usedThisMonth] = await Promise.all([
    db.reservation.findMany({
      where: { memberId: member.id, status: "confirmed", slot: { startsAt: { gt: now } } },
      include: { slot: { include: { bed: true } } },
      orderBy: { slot: { startsAt: "asc" } },
    }),
    db.reservation.count({
      where: { memberId: member.id, status: "confirmed", slot: { startsAt: { gte: start, lt: end } } },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">{member.displayName} 様のマイページ</h1>
        <form action={memberLogout}>
          <button className="text-sm text-gray-500 underline">ログアウト</button>
        </form>
      </div>

      {sp.reserved && <Notice tone="success">予約が確定しました。</Notice>}
      {sp.canceled && <Notice tone="success">予約を取り消しました。</Notice>}
      {typeof sp.error === "string" && <Notice tone="error">{sp.error}</Notice>}
      {member.status === "past_due" && (
        <Notice tone="warning">
          今月の会費のお支払いが確認できませんでした。お支払い情報を更新するまで、新しい予約はできません。
        </Notice>
      )}

      <Card className="space-y-3">
        <div className="flex items-center gap-2">
          <h2 className="font-bold">ご契約</h2>
          <StatusBadge status={member.status} />
        </div>
        {member.plan ? (
          <p className="text-sm">
            {member.plan.name}（{yen(member.plan.price)} / 月）
            <br />
            今月の利用：{usedThisMonth} / {member.plan.maxPerMonth}回
          </p>
        ) : (
          <p className="text-sm text-gray-600">まだプランを契約していません。</p>
        )}
      </Card>

      <Card className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-bold">これからのご予約</h2>
          <LinkButton href="/reserve" variant="secondary" className="py-1.5">予約を追加</LinkButton>
        </div>
        {upcoming.length === 0 ? (
          <p className="text-sm text-gray-600">予約はありません。</p>
        ) : (
          <ul className="divide-y divide-black/5">
            {upcoming.map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                <span>
                  {formatDate(r.slot.startsAt)} {formatTime(r.slot.startsAt)}〜{formatTime(r.slot.endsAt)}
                  <span className="ml-2 text-gray-500">{r.slot.bed.name}・{r.slot.course}分</span>
                </span>
                <form action={cancelReservation}>
                  <input type="hidden" name="reservationId" value={r.id} />
                  <Button variant="danger" className="py-1.5">取り消す</Button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
