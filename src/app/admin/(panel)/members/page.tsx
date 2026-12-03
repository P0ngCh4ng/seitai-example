import { db } from "@/lib/db";
import { formatDate } from "@/lib/time";
import { Card, StatusBadge } from "@/components/ui";
import type { MemberStatus } from "@/generated/prisma/enums";

const statuses: { value: MemberStatus | ""; label: string }[] = [
  { value: "", label: "すべて" },
  { value: "active", label: "有効" },
  { value: "past_due", label: "予約ロック" },
  { value: "pending", label: "未契約" },
  { value: "canceled", label: "解約" },
];

export default async function MembersPage({ searchParams }: PageProps<"/admin/members">) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const status = statuses.some((s) => s.value && s.value === sp.status) ? (sp.status as MemberStatus) : undefined;
  const members = await db.member.findMany({
    where: { ...(q ? { displayName: { contains: q } } : {}), ...(status ? { status } : {}) },
    include: { plan: true, _count: { select: { reservations: { where: { status: "confirmed" } } } } },
    orderBy: { createdAt: "desc" },
    take: 200,
  });
  const input = "rounded-lg border border-black/15 px-3 py-2 text-sm";

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">会員一覧</h1>
      <Card>
        <form className="flex flex-wrap items-end gap-3 text-sm">
          <label className="space-y-1"><span className="block">名前</span><input name="q" defaultValue={q} className={input} /></label>
          <label className="space-y-1">
            <span className="block">状態</span>
            <select name="status" defaultValue={status ?? ""} className={input}>
              {statuses.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </label>
          <button className="rounded-lg bg-emerald-700 px-4 py-2 font-semibold text-white">絞り込む</button>
        </form>
      </Card>
      <Card className="overflow-x-auto">
        <p className="mb-3 text-sm text-gray-500">{members.length}人（最大200人まで表示）</p>
        <table className="w-full min-w-[560px] text-sm">
          <thead className="text-left text-gray-500">
            <tr><th className="py-2">名前</th><th>プラン</th><th>状態</th><th>予約数</th><th>登録日</th></tr>
          </thead>
          <tbody>
            {members.map((m) => (
              <tr key={m.id} className="border-t border-black/5">
                <td className="py-2">{m.displayName}{m.isDemo && <span className="ml-1 text-xs text-gray-400">デモ</span>}</td>
                <td>{m.plan?.name ?? "－"}</td>
                <td><StatusBadge status={m.status} /></td>
                <td>{m._count.reservations}</td>
                <td>{formatDate(m.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
