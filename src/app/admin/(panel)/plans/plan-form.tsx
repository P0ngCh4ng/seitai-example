"use client";

import { useActionState } from "react";
import { updatePlan } from "@/app/actions/admin";
import { Button, Notice } from "@/components/ui";

type Plan = { id: string; price: number; maxActiveReservations: number; maxPerMonth: number };
const input = "w-28 rounded-lg border border-black/15 px-3 py-2 text-sm";

export function PlanForm({ plan }: { plan: Plan }) {
  const [state, action, pending] = useActionState(updatePlan, undefined);
  return (
    <form action={action} className="space-y-3 text-sm">
      <input type="hidden" name="id" value={plan.id} />
      <label className="flex items-center justify-between gap-3">
        <span>月額（円）</span>
        <input type="number" name="price" min={0} defaultValue={plan.price} className={input} />
      </label>
      <label className="flex items-center justify-between gap-3">
        <span>同時に持てる予約数</span>
        <input type="number" name="maxActiveReservations" min={1} defaultValue={plan.maxActiveReservations} className={input} />
      </label>
      <label className="flex items-center justify-between gap-3">
        <span>月の利用回数</span>
        <input type="number" name="maxPerMonth" min={1} defaultValue={plan.maxPerMonth} className={input} />
      </label>
      {state?.error && <Notice tone="error">{state.error}</Notice>}
      {state?.message && <Notice tone="success">{state.message}</Notice>}
      <Button disabled={pending}>保存</Button>
    </form>
  );
}
