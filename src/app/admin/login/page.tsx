import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/session";
import { Card } from "@/components/ui";
import { LoginForm } from "./login-form";

export default async function AdminLoginPage() {
  if (await getAdmin()) redirect("/admin");
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-12">
      <Card className="w-full max-w-sm space-y-5">
        <h1 className="text-lg font-bold">管理画面ログイン</h1>
        <LoginForm />
        <p className="text-xs text-gray-500">デモ用のログイン情報は、ポートフォリオの説明欄に記載しています。</p>
      </Card>
    </main>
  );
}
