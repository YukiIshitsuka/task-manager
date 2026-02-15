本プロジェクトはantigravityで検証用に作成したタスク管理アプリです。

# Task Manager

チーム、プロジェクト、タスクを管理するためのWebアプリケーションです。
ガントチャートによるタスクの可視化や、メンバー管理機能を備えています。

## 機能概要

- **チーム管理**: チームの作成、メンバーの招待
- **プロジェクト管理**: プロジェクトの作成、メンバーのアサイン
- **タスク管理**: タスクの作成、編集、削除、ステータス管理
- **ガントチャート**: チームごとのタスク進捗をガントチャートで表示
- **認証**: JWTを使用したセキュアな認証システム

## 技術スタック

### Frontend
- **Framework**: React (Vite)
- **Language**: TypeScript
- **UI Library**: Material UI (MUI)
- **Gantt Chart**: frappe-gantt-react (Custom wrapper around frappe-gantt)

### Backend
- **Framework**: Hono
- **Language**: TypeScript (Node.js)
- **ORM**: Drizzle ORM
- **Database**: PostgreSQL

## 起動方法

### 推奨: Podman Compose を使用する場合

Podman と Podman Compose がインストールされている必要があります。

1. プロジェクトのルートディレクトリで以下のコマンドを実行します。

```bash
podman-compose up --build
```

2. **重要**: データベースのスキーマ反映 (初回および変更時)

別のターミナルで以下のコマンドを実行し、データベースにテーブルを作成します。

```bash
podman-compose exec backend npx drizzle-kit push
```

3. 以下のURLにアクセスします。

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000

---

### 手動セットアップ (ローカル開発)

Podman を使用せずに各サービスを個別に起動する場合の手順です。

#### 1. データベースの起動

PostgreSQL を起動し、以下のデータベースとユーザーを作成してください（または `compose.yaml` の `db` サービスのみを起動します）。

- **Database**: `taskmanager`
- **User**: `user`
- **Password**: `password`
- **Port**: `5432`

※ `podman-compose up db -d` でデータベースのみをコンテナで起動することも可能です。

#### 2. Backend のセットアップ

```bash
cd backend
npm install

# マイグレーションの実行 (データベース・テーブルの作成)
npm run build # または npx drizzle-kit push
```

**開発サーバーの起動:**
```bash
npm run dev
```
サーバーは `http://localhost:3000` で起動します。

#### 3. Frontend のセットアップ

別のターミナルを開いて実行します。

```bash
cd frontend
npm install
```

**開発サーバーの起動:**
```bash
npm run dev
```
ブラウザで `http://localhost:5173` にアクセスしてください。

## アカウントについて

初回起動時はアカウントが存在しないため、サインアップ画面から新しいユーザーを作成してログインしてください。
