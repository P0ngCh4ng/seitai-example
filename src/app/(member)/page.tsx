import { db } from "@/lib/db";
import { Card, LinkButton } from "@/components/ui";
import { yen } from "@/lib/time";

export default async function Home() {
  const plans = await db.plan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div className="space-y-10">
      <section className="text-center space-y-4 pt-4">
        <h1 className="text-2xl font-bold">からだを、月額で整える。</h1>
        <p className="text-sm text-gray-600 leading-relaxed">
          こもれび整体院は、月額制の整体院です。
          <br />
          予約はLINEから、空いている時間を選ぶだけ。
        </p>
        <div className="flex justify-center gap-3">
          <LinkButton href="/reserve">空き状況を見る</LinkButton>
          <LinkButton href="/login" variant="secondary">ログイン</LinkButton>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-bold">料金プラン</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {plans.map((p) => (
            <Card key={p.id}>
              <h3 className="font-bold">{p.name}</h3>
              <p className="mt-2 text-2xl font-bold text-emerald-800">
                {yen(p.price)}
                <span className="text-sm font-normal text-gray-500"> / 月</span>
              </p>
              <ul className="mt-3 space-y-1 text-sm text-gray-600">
                <li>月{p.maxPerMonth}回まで利用できます</li>
                <li>同時に{p.maxActiveReservations}件まで予約できます</li>
              </ul>
            </Card>
          ))}
        </div>
      </section>

      <section className="space-y-2 text-sm text-gray-600">
        <h2 className="text-lg font-bold text-gray-900">店舗情報</h2>
        <p>営業時間 10:00〜18:00（水曜定休）／施術ベッド2台</p>
      </section>
    </div>
  );
}
