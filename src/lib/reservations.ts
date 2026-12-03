import "server-only";
import { Prisma } from "@/generated/prisma/client";
import { db } from "./db";
import { jstMonthRange } from "./time";

export class ReservationError extends Error {}

/**
 * 予約を確定する。
 * - 予約できるのは status が active の会員だけ
 * - プランの「同時に持てる予約数」「月の利用回数」をサーバー側で確認する
 * - 同じ枠の二重予約は DB の部分一意インデックスで防ぐ
 */
export async function reserveSlot(memberId: string, slotId: string) {
  try {
    return await db.$transaction(async (tx) => {
      // 同じ会員の予約処理を直列にするため、会員の行をロックする
      await tx.$queryRaw`SELECT id FROM members WHERE id = ${memberId} FOR UPDATE`;

      const member = await tx.member.findUnique({ where: { id: memberId }, include: { plan: true } });
      if (!member) throw new ReservationError("会員が見つかりません。");
      if (member.status === "past_due")
        throw new ReservationError("お支払いが確認できないため、新しい予約はできません。お支払い情報を更新してください。");
      if (member.status !== "active" || !member.plan)
        throw new ReservationError("予約するには、プランのご契約が必要です。");

      const slot = await tx.slot.findUnique({ where: { id: slotId } });
      if (!slot || slot.isBlocked) throw new ReservationError("この枠は予約できません。");
      if (slot.startsAt <= new Date()) throw new ReservationError("開始時刻を過ぎた枠は予約できません。");

      const now = new Date();
      const active = await tx.reservation.count({
        where: { memberId, status: "confirmed", slot: { startsAt: { gt: now } } },
      });
      if (active >= member.plan.maxActiveReservations)
        throw new ReservationError(
          `${member.plan.name}で同時に持てる予約は${member.plan.maxActiveReservations}件までです。`,
        );

      const { start, end } = jstMonthRange(slot.startsAt);
      const monthly = await tx.reservation.count({
        where: { memberId, status: "confirmed", slot: { startsAt: { gte: start, lt: end } } },
      });
      if (monthly >= member.plan.maxPerMonth)
        throw new ReservationError(`${member.plan.name}の利用は月${member.plan.maxPerMonth}回までです。`);

      return tx.reservation.create({ data: { memberId, slotId }, include: { slot: { include: { bed: true } } } });
    });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002")
      throw new ReservationError("この枠は先に予約が入りました。別の枠を選んでください。");
    throw e;
  }
}

/** 会員自身による予約のキャンセル。開始前の自分の予約だけ取り消せる */
export async function cancelByMember(memberId: string, reservationId: string) {
  const r = await db.reservation.findUnique({ where: { id: reservationId }, include: { slot: true } });
  if (!r || r.memberId !== memberId) throw new ReservationError("予約が見つかりません。");
  if (r.status !== "confirmed") throw new ReservationError("この予約はすでに取り消されています。");
  if (r.slot.startsAt <= new Date()) throw new ReservationError("開始時刻を過ぎた予約は取り消せません。");
  return db.reservation.update({ where: { id: r.id }, data: { status: "canceled", canceledAt: new Date() } });
}

/** 管理者による予約のキャンセル */
export async function cancelByAdmin(reservationId: string) {
  return db.reservation.updateMany({
    where: { id: reservationId, status: "confirmed" },
    data: { status: "canceled", canceledAt: new Date() },
  });
}
