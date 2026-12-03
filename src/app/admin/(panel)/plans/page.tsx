import { db } from "@/lib/db";
import { Card } from "@/components/ui";
import { PlanForm } from "./plan-form";

export default async function PlansPage() {
  const plans = await db.plan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">プラン設定</h1>
      <p className="text-sm text-gray-600">予約の上限は、変更したその時点から新しい予約に使われます。</p>
      <div className="grid gap-4 lg:grid-cols-2">
        {plans.map((p) => (
          <Card key={p.id} className="space-y-4">
            <h2 className="font-bold">{p.name}</h2>
            <PlanForm plan={{ id: p.id, price: p.price, maxActiveReservations: p.maxActiveReservations, maxPerMonth: p.maxPerMonth }} />
          </Card>
        ))}
      </div>
    </div>
  );
}
