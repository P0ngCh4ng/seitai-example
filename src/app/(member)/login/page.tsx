import { redirect } from "next/navigation";
import { demoLogin } from "@/app/actions/member";
import { Button, Card } from "@/components/ui";
import { getMember } from "@/lib/session";

export default async function LoginPage() {
  if (await getMember()) redirect("/mypage");
  return (
    <Card className="mx-auto max-w-sm space-y-5 text-center">
      <h1 className="text-lg font-bold">ログイン</h1>
      <Button variant="line" className="w-full" disabled title="LINE連携は準備中です">
        LINEでログイン（準備中）
      </Button>
      <div className="text-xs text-gray-500">または</div>
      <form action={demoLogin}>
        <Button className="w-full">デモ会員として試す</Button>
      </form>
      <p className="text-xs text-gray-500 leading-relaxed">
        デモ会員は「月4回プラン」を契約済みの状態で作られます。
        <br />
        入力した内容は、ほかの人には表示されません。
      </p>
    </Card>
  );
}
