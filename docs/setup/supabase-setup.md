# Supabase Setup Guide

## 1. Create Supabase Project

1. Go to [https://supabase.com/dashboard](https://supabase.com/dashboard)
2. Click "New Project"
3. Fill in project details
4. Wait for database provisioning (~2 minutes)

## 2. Get Project Credentials

Navigate to **Settings > API**:

- **Project URL**: Copy to `NEXT_PUBLIC_SUPABASE_URL`
- **Anon/Public Key**: Copy to `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## 3. Run Database Migration

1. Open **SQL Editor** in Supabase Dashboard
2. Copy contents of `supabase/migrations/20260213_initial_schema.sql`
3. Paste and click "Run"
4. Verify tables created: `users`, `reports`, `pr_cache`, `system_config`

## 4. Configure GitHub OAuth

### 4.1 Create GitHub OAuth App

1. Go to [GitHub Developer Settings](https://github.com/settings/developers)
2. Click **New OAuth App**
3. Fill in:
   - **Application name**: `GitHub PR Performance Analyzer (Dev)`
   - **Homepage URL**: `http://localhost:3000`
   - **Authorization callback URL**: `https://<your-project-ref>.supabase.co/auth/v1/callback`
     - Get this from Supabase Dashboard > Authentication > Providers > GitHub
4. Click **Register application**
5. Copy **Client ID**
6. Click **Generate a new client secret** and copy it

### 4.2 Configure in Supabase

1. Go to **Authentication > Providers** in Supabase Dashboard
2. Enable **GitHub** provider
3. Paste:
   - **GitHub Client ID**
   - **GitHub Client Secret**
4. Click **Save**

## 5. Security Configuration

Generate a secure encryption key for storing sensitive tokens:

**Using Node.js (Recommended):**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

**Using OpenSSL:**
```bash
openssl rand -hex 32
```

Add this key to your `.env.local` as `DATA_ENCRYPTION_KEY`.

## 6. Update Environment Variables

Create `.env.local`:

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# GitHub OAuth (for system token - Story 1.5)
GITHUB_SYSTEM_TOKEN=ghp_xxxxxxxxxxxx
```

## 6. Test Authentication

Run dev server:
```bash
npm run dev
```

Navigate to `http://localhost:3000/login` and test GitHub login.

## 7. Verify User Creation

After first login:
1. Go to Supabase Dashboard > **Table Editor > users**
2. First user should have `role = 'SUPER_ADMIN'`
3. Subsequent users have `role = 'PENDING'`

---

**Done!** Auth configured ✅
