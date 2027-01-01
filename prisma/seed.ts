import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { planSlots } from "../src/lib/slot-plan";
import { addDays, todayJst } from "../src/lib/time";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

async function main() {
  // 管理者。ADMIN_PASSWORD が未設定か空なら作らない（推測できるパスワードで公開しないため）
  const email = (process.env.ADMIN_EMAIL || "admin@example.com").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (password) {
    const passwordHash = await bcrypt.hash(password, 10);
    await db.admin.upsert({ where: { email }, update: { passwordHash }, create: { email, passwordHash } });
  }

  if ((await db.plan.count()) === 0) {
    await db.plan.createMany({
      data: [
        { name: "月4回プラン", price: 8800, maxActiveReservations: 2, maxPerMonth: 4, sortOrder: 1 },
        { name: "通い放題プラン", price: 14800, maxActiveReservations: 3, maxPerMonth: 20, sortOrder: 2 },
      ],
    });
  }

  if ((await db.bed.count()) === 0) {
    await db.bed.createMany({ data: [{ name: "ベッド1", sortOrder: 1 }, { name: "ベッド2", sortOrder: 2 }] });
  }

  // 今日から2週間分の枠（水曜定休、10:00〜18:00、60分）
  const beds = await db.bed.findMany();
  const today = todayJst();
  const slots = planSlots({
    from: today,
    to: addDays(today, 13),
    bedIds: beds.map((b) => b.id),
    openTime: "10:00",
    closeTime: "18:00",
    course: 60,
    closedWeekdays: [3],
  });
  const { count } = await db.slot.createMany({ data: slots, skipDuplicates: true });
  console.log(`seed: 管理者 ${password ? "設定済み" : "スキップ（ADMIN_PASSWORD が未設定）"} / 枠 ${count}件を追加`);
}

main()
  .then(() => db.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await db.$disconnect();
    process.exit(1);
  });
