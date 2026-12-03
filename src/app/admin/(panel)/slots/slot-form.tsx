"use client";

import { useActionState } from "react";
import { createSlots } from "@/app/actions/admin";
import { Button, Notice } from "@/components/ui";

const input = "rounded-lg border border-black/15 px-3 py-2 text-sm";
const weekdays = ["日", "月", "火", "水", "木", "金", "土"];

export function SlotForm({ beds, today }: { beds: { id: string; name: string }[]; today: string }) {
  const [state, action, pending] = useActionState(createSlots, undefined);
  return (
    <form action={action} className="space-y-4 text-sm">
      <div className="flex flex-wrap items-end gap-3">
        <label className="space-y-1"><span className="block">開始日</span><input type="date" name="from" defaultValue={today} required className={input} /></label>
        <label className="space-y-1"><span className="block">終了日</span><input type="date" name="to" defaultValue={today} required className={input} /></label>
        <label className="space-y-1"><span className="block">営業開始</span><input type="time" name="openTime" defaultValue="10:00" step={1800} required className={input} /></label>
        <label className="space-y-1"><span className="block">営業終了</span><input type="time" name="closeTime" defaultValue="18:00" step={1800} required className={input} /></label>
        <label className="space-y-1">
          <span className="block">コース</span>
          <select name="course" defaultValue="60" className={input}>
            <option value="30">30分</option>
            <option value="60">60分</option>
          </select>
        </label>
      </div>
      <fieldset className="flex flex-wrap gap-4">
        <legend className="mb-1">ベッド</legend>
        {beds.map((b) => (
          <label key={b.id} className="flex items-center gap-1.5">
            <input type="checkbox" name="bedIds" value={b.id} defaultChecked /> {b.name}
          </label>
        ))}
      </fieldset>
      <fieldset className="flex flex-wrap gap-4">
        <legend className="mb-1">定休日（枠を作らない曜日）</legend>
        {weekdays.map((w, i) => (
          <label key={w} className="flex items-center gap-1.5">
            <input type="checkbox" name="closedWeekdays" value={i} defaultChecked={i === 3} /> {w}
          </label>
        ))}
      </fieldset>
      {state?.error && <Notice tone="error">{state.error}</Notice>}
      {state?.message && <Notice tone="success">{state.message}</Notice>}
      <Button disabled={pending}>{pending ? "作成しています…" : "枠を作成"}</Button>
    </form>
  );
}
