import Link from "next/link";

export function SiteHeader({ loggedIn }: { loggedIn: boolean }) {
  return (
    <header className="bg-white border-b border-black/5">
      <div className="mx-auto max-w-3xl flex items-center justify-between px-4 h-14">
        <Link href="/" className="font-bold text-emerald-800">
          こもれび整体院
        </Link>
        <nav className="flex gap-4 text-sm">
          <Link href="/reserve" className="hover:text-emerald-700">予約する</Link>
          {loggedIn ? (
            <Link href="/mypage" className="hover:text-emerald-700">マイページ</Link>
          ) : (
            <Link href="/login" className="hover:text-emerald-700">ログイン</Link>
          )}
        </nav>
      </div>
    </header>
  );
}
