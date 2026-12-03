import Link from "next/link";
import { requireAdmin } from "@/lib/session";
import { adminLogout } from "@/app/actions/admin";

const nav = [
  { href: "/admin", label: "ダッシュボード" },
  { href: "/admin/slots", label: "枠管理" },
  { href: "/admin/reservations", label: "予約一覧" },
  { href: "/admin/members", label: "会員一覧" },
  { href: "/admin/plans", label: "プラン設定" },
] as const;

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  return (
    <div className="flex flex-1 flex-col md:flex-row">
      <aside className="bg-emerald-900 text-emerald-50 md:w-52 md:shrink-0">
        <div className="px-4 py-4 font-bold">こもれび整体院 管理</div>
        <nav className="flex gap-1 overflow-x-auto px-2 pb-2 md:flex-col md:pb-4">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="shrink-0 rounded-md px-3 py-2 text-sm hover:bg-emerald-800">
              {n.label}
            </Link>
          ))}
        </nav>
        <form action={adminLogout} className="hidden px-4 pb-4 text-xs text-emerald-200 md:block">
          <p className="truncate">{admin.email}</p>
          <button className="mt-1 underline">ログアウト</button>
        </form>
      </aside>
      <main className="flex-1 bg-gray-50 px-4 py-6 md:px-8">{children}</main>
    </div>
  );
}
