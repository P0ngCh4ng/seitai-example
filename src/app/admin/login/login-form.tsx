"use client";

import { useActionState, useState } from "react";
import { adminLogin } from "@/app/actions/admin";
import { Button, Notice } from "@/components/ui";

const input = "w-full rounded-lg border border-black/15 px-3 py-2 text-sm";

export function LoginForm() {
  const [state, action, pending] = useActionState(adminLogin, undefined);
  // 送信後にフォームが初期化されても、入力したメールアドレスは残す
  const [email, setEmail] = useState("");
  return (
    <form action={action} className="space-y-3">
      <label className="block space-y-1 text-sm">
        <span>メールアドレス</span>
        <input name="email" type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} className={input} />
      </label>
      <label className="block space-y-1 text-sm">
        <span>パスワード</span>
        <input name="password" type="password" required autoComplete="current-password" className={input} />
      </label>
      {state?.error && <Notice tone="error">{state.error}</Notice>}
      <Button className="w-full" disabled={pending}>{pending ? "確認しています…" : "ログイン"}</Button>
    </form>
  );
}
