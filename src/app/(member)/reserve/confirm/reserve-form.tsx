"use client";

import { useActionState } from "react";
import { reserve } from "@/app/actions/member";
import { Button, Notice } from "@/components/ui";

export function ReserveForm({ slotId, disabled }: { slotId: string; disabled: boolean }) {
  const [state, action, pending] = useActionState(reserve, undefined);
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="slotId" value={slotId} />
      {state?.error && <Notice tone="error">{state.error}</Notice>}
      <Button className="w-full" disabled={disabled || pending}>
        {pending ? "予約しています…" : "この内容で予約する"}
      </Button>
    </form>
  );
}
