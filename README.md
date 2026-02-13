# GitHub PR Performance Analyzer

Project to analyze the performance of Pull Requests on GitHub, providing metrics on review time, size, and team engagement.

## 🚀 Features

### Core
- **Authentication:** Secure GitHub OAuth login with Supabase.
- **RBAC:** Role-Based Access Control (Super Admin, Manager, Developer, Pending).
- **Security:** AES-256 Encryption for sensitive tokens.

### Data & Analytics
- **Ingestion Engine:** Robust GitHub API client with rate-limiting and throttling.
- **Normalization:** Standardized PR metrics (Additions, Deletions, Cycle Time).
- **Dashboards:** Interactive reports visualization (Time to Merge, Throughput, Size).

---

## 🛠 Tech Stack

- **Framework:** Next.js 14+ (App Router)
- **Language:** TypeScript
- **Database:** Supabase (PostgreSQL)
- **Styling:** TailwindCSS + Shadcn/UI
- **Auth:** Supabase Auth (GitHub Provider)

---

## 🏁 Getting Started

### 1. Prerequisites
- Node.js 18+
- Supabase Project

### 2. Environment Setup
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```

Generate a secure encryption key for `DATA_ENCRYPTION_KEY`:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Fill in your Supabase and GitHub credentials in `.env.local`.

### 3. Database Setup
Run the SQL migration located in `supabase/migrations/20260213_initial_schema.sql` in your Supabase SQL Editor.

### 4. Run Locally
```bash
npm install
npm run dev
```

---

## 📍 Key Routes & Workflows

### 👑 Admin
- **/admin/settings**: Configure the **GitHub System Token** (PAT). *Required for ingestion.*
- **/admin/team**: Manage user roles (Promote Pending users).

### 💻 Developer
- **/dev/ingest**: Tool to manually trigger PR ingestion for a repository.
  - *Usage:* Enter `owner` (e.g., `facebook`) and `repo` (e.g., `react`).
- **/dev/reports**: View your personal PR impact (Coming Soon).

### 📊 Manager / User
- **/dashboard**: Main overview.
- **/dashboard/reports**: Detailed analytics. Enter `owner/repo` to view stats.

---

## 🤖 AIOS Integration
This project is managed by AIOS (Artificial Intelligence Operating System).
- **Core:** `.aios-core/`
- **Agents:** `.agent/`
- **Orion (Master):** Orchestrates the project.
- **Dex (Dev):** Implements code and features.
- **Gage (DevOps):** Manages deployment.
