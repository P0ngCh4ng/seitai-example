import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "こもれび整体院｜予約（デモ）",
  description: "LINEから予約と月額の支払いができる、整体院向け予約・会員管理システムのデモです。",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ja" className="h-full antialiased">
      <body className="min-h-full flex flex-col font-sans">
        <div className="bg-amber-100 text-amber-900 text-xs text-center py-1.5 px-3">
          これはポートフォリオ用のデモです。実在の店舗ではありません。決済はテストモードで動きます。
        </div>
        {children}
      </body>
    </html>
  );
}
