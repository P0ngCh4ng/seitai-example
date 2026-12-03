"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { createSession, deleteSession, getMember } from "@/lib/session";
import { cancelByMember, reserveSlot, ReservationError } from "@/lib/reservations";

/** LINEを使わずに試せるデモ会員を作ってログインする（月4回プラン・有効） */
export async function demoLogin() {
  const plan = await db.plan.findFirst({ orderBy: { sortOrder: "asc" } });
  const suffix = Math.floor(1000 + Math.random() * 9000);
  const member = await db.member.create({
    data: { displayName: `デモ会員${suffix}`, isDemo: true, status: "active", planId: plan?.id },
  });
  await createSession("member", member.id);
  redirect("/reserve");
}

export async function memberLogout() {
  await deleteSession("member");
  redirect("/");
}

export type ActionState = { error?: string } | undefined;

export async function reserve(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const member = await getMember();
  if (!member) redirect("/login");
  const slotId = String(formData.get("slotId") ?? "");
  try {
    await reserveSlot(member.id, slotId);
  } catch (e) {
    if (e instanceof ReservationError) return { error: e.message };
    throw e;
  }
  redirect("/mypage?reserved=1");
}

export async function cancelReservation(formData: FormData) {
  const member = await getMember();
  if (!member) redirect("/login");
  try {
    await cancelByMember(member.id, String(formData.get("reservationId") ?? ""));
  } catch (e) {
    if (e instanceof ReservationError) redirect(`/mypage?error=${encodeURIComponent(e.message)}`);
    throw e;
  }
  redirect("/mypage?canceled=1");
}
