# こもれび整体院 予約・会員管理デモ

LINEから予約と月額の支払いができる、整体院向けの予約・会員管理システムのデモです。
架空の店舗を題材にしたポートフォリオ用のアプリで、決済はStripeのテストモードで動きます。

## できること（現時点）

- 会員：空き枠の確認、予約、キャンセル、マイページ
- 予約のルール：プランごとの「同時に持てる予約数」と「月の利用回数」をサーバー側で確認
- 二重予約の防止：同じ枠に確定済みの予約は1件だけ（PostgreSQLの部分一意インデックス）
- 管理者：ダッシュボード、枠の一括作成とブロック、予約一覧と取り消し、会員一覧、プラン設定
- デモ会員ログイン：LINEを使わずに、契約済みの会員として試せる

## これから作るもの

1. LINEログイン（LIFF）と、予約の確定・キャンセルのLINE通知
2. Stripeの月額決済、Webhook、決済失敗時の予約ロック、カード更新、再請求
3. ダッシュボードの集計とCSV出力

## 技術構成

| 役割 | 技術 |
| --- | --- |
| 画面とサーバー | Next.js 16（App Router、Server Actions）、TypeScript |
| DB | PostgreSQL、Prisma 7 |
| 見た目 | Tailwind CSS 4 |
| 認証 | 署名付きCookie（jose）、パスワードはbcryptでハッシュ化 |
| 公開先 | Vercel、Neon |

## ローカルで動かす

```bash
cp .env.example .env   # DATABASE_URL と SESSION_SECRET を設定する
npm install
npm run db:migrate     # テーブルを作る
npm run db:seed        # 管理者・プラン・ベッド・2週間分の枠を作る
npm run dev
```

- 会員画面：http://localhost:3000
- 管理画面：http://localhost:3000/admin（`.env` の ADMIN_EMAIL / ADMIN_PASSWORD でログイン）

## Vercelに公開する

1. VercelでこのリポジトリをImportする
2. 環境変数 `DATABASE_URL`、`SESSION_SECRET`、`ADMIN_EMAIL`、`ADMIN_PASSWORD` を設定する
3. 本番にデプロイすると `vercel-build` でマイグレーションと初期データの投入が実行される（プレビューではDBに書き込まない）

`ADMIN_PASSWORD` が未設定なら、管理者は作られません。設定または変更した後は、再デプロイすると反映されます。
本番デプロイのたびに、その日から2週間分の足りない枠が追加されます。

## ディレクトリ

```
prisma/              スキーマ、マイグレーション、初期データ
src/app/(member)/    会員向け画面（トップ、ログイン、予約、マイページ）
src/app/admin/       管理画面
src/app/actions/     Server Actions（会員用・管理者用）
src/lib/             DB接続、セッション、予約ロジック、日時の変換
```

日時はDBにUTCで保存し、画面と入力は日本時間で扱います。
