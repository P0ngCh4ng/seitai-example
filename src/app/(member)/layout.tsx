import { SiteHeader } from "@/components/site-header";
import { getMember } from "@/lib/session";

export default async function MemberLayout({ children }: { children: React.ReactNode }) {
  const member = await getMember();
  return (
    <>
      <SiteHeader loggedIn={!!member} />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8">{children}</main>
      <footer className="text-center text-xs text-gray-500 py-6">
        <a href="/admin" className="underline">管理画面（デモ）</a>
      </footer>
    </>
  );
}
