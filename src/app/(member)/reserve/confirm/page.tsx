import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireMember } from "@/lib/session";
import { formatDate, formatTime, toJstDateString } from "@/lib/time";
import { Card, LinkButton, Notice } from "@/components/ui";
import { ReserveForm } from "./reserve-form";

export default async function ConfirmPage({ searchParams }: PageProps<"/reserve/confirm">) {
  const member = await requireMember();
  const { slot: slotId } = await searchParams;
  if (typeof slotId !== "string") notFound();
  const slot = await db.slot.findUnique({ where: { id: slotId }, include: { bed: true } });
  if (!slot) notFound();

  return (
    <Card className="mx-auto max-w-md space-y-5">
      <h1 className="text-lg font-bold">予約内容の確認</h1>
      <dl className="grid grid-cols-[6rem_1fr] gap-y-2 text-sm">
        <dt className="text-gray-500">日時</dt>
        <dd>
          {formatDate(slot.startsAt)} {formatTime(slot.startsAt)}〜{formatTime(slot.endsAt)}
        </dd>
        <dt className="text-gray-500">コース</dt>
        <dd>整体 {slot.course}分</dd>
        <dt className="text-gray-500">ベッド</dt>
        <dd>{slot.bed.name}</dd>
        <dt className="text-gray-500">お名前</dt>
        <dd>{member.displayName} 様</dd>
        <dt className="text-gray-500">プラン</dt>
        <dd>{member.plan?.name ?? "未契約"}</dd>
      </dl>
      {member.status !== "active" && (
        <Notice tone="warning">
          {member.status === "past_due"
            ? "お支払いが確認できないため、新しい予約はできません。"
            : "予約するには、プランのご契約が必要です。"}
        </Notice>
      )}
      <ReserveForm slotId={slot.id} disabled={member.status !== "active"} />
      <LinkButton href={`/reserve?date=${toJstDateString(slot.startsAt)}`} variant="secondary" className="w-full">
        空き状況に戻る
      </LinkButton>
    </Card>
  );
}
