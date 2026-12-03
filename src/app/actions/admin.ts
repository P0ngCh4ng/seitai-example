"use server";

import bcrypt from "bcryptjs";
import { z } from "zod";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { createSession, deleteSession, getAdmin } from "@/lib/session";
import { cancelByAdmin } from "@/lib/reservations";
import { planSlots } from "@/lib/slot-plan";
import { addDays } from "@/lib/time";

export type FormState = { error?: string; message?: string } | undefined;

async function mustBeAdmin() {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}

export async function adminLogin(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const admin = await db.admin.findUnique({ where: { email } });
  if (!admin || !(await bcrypt.compare(password, admin.passwordHash))) {
    return { error: "メールアドレスかパスワードが違います。" };
  }
  await createSession("admin", admin.id);
  redirect("/admin");
}

export async function adminLogout() {
  await deleteSession("admin");
  redirect("/admin/login");
}

const slotSchema = z
  .object({
    from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    openTime: z.string().regex(/^\d{2}:\d{2}$/),
    closeTime: z.string().regex(/^\d{2}:\d{2}$/),
    course: z.coerce.number().refine((v) => v === 30 || v === 60),
    bedIds: z.array(z.string()).min(1, "ベッドを1つ以上選んでください。"),
    closedWeekdays: z.array(z.coerce.number().int().min(0).max(6)),
  })
  .refine((v) => v.from <= v.to, "終了日は開始日以降にしてください。")
  .refine((v) => v.to <= addDays(v.from, 61), "一度に作れるのは62日分までです。")
  .refine((v) => v.openTime < v.closeTime, "終了時刻は開始時刻より後にしてください。");

export async function createSlots(_prev: FormState, formData: FormData): Promise<FormState> {
  await mustBeAdmin();
  const parsed = slotSchema.safeParse({
    from: formData.get("from"),
    to: formData.get("to"),
    openTime: formData.get("openTime"),
    closeTime: formData.get("closeTime"),
    course: formData.get("course"),
    bedIds: formData.getAll("bedIds"),
    closedWeekdays: formData.getAll("closedWeekdays"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "入力内容を確認してください。" };
  const slots = planSlots(parsed.data);
  const { count } = await db.slot.createMany({ data: slots, skipDuplicates: true });
  revalidatePath("/admin/slots");
  return { message: `${count}件の枠を作成しました。（すでにある枠はそのままです）` };
}

export async function toggleSlotBlock(formData: FormData) {
  await mustBeAdmin();
  const id = String(formData.get("slotId") ?? "");
  const slot = await db.slot.findUnique({ where: { id } });
  if (slot) await db.slot.update({ where: { id }, data: { isBlocked: !slot.isBlocked } });
  revalidatePath("/admin/slots");
}

export async function adminCancelReservation(formData: FormData) {
  await mustBeAdmin();
  await cancelByAdmin(String(formData.get("reservationId") ?? ""));
  revalidatePath("/admin/reservations");
  revalidatePath("/admin");
}

const planSchema = z.object({
  id: z.string(),
  price: z.coerce.number().int().min(0).max(1_000_000),
  maxActiveReservations: z.coerce.number().int().min(1).max(50),
  maxPerMonth: z.coerce.number().int().min(1).max(100),
});

export async function updatePlan(_prev: FormState, formData: FormData): Promise<FormState> {
  await mustBeAdmin();
  const parsed = planSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: "数値を確認してください。" };
  const { id, ...data } = parsed.data;
  await db.plan.update({ where: { id }, data });
  revalidatePath("/admin/plans");
  return { message: "保存しました。" };
}
