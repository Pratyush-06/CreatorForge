# Supabase Setup Guide for CreatorForge

This guide will help you set up Supabase authentication and database for CreatorForge.

## Prerequisites

- A Supabase account (sign up at https://supabase.com)
- Node.js and npm installed

## Step 1: Create a Supabase Project

1. Go to https://app.supabase.com
2. Click "New Project"
3. Fill in:
   - **Name**: CreatorForge
   - **Database Password**: Choose a strong password (save this!)
   - **Region**: Choose closest to your users
4. Click "Create new project" and wait ~2 minutes for provisioning

## Step 2: Get Your API Keys

1. In your Supabase project dashboard, go to **Settings** → **API**
2. Copy the following values:
   - **Project URL** (e.g., `https://xxxxx.supabase.co`)
   - **anon public** key (safe to use in browser)
   - **service_role** key (keep secret, server-only)

## Step 3: Configure Environment Variables

1. In your CreatorForge project root, create a `.env.local` file:

```bash
cp .env.example .env.local
```

2. Edit `.env.local` and paste your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
```

3. **IMPORTANT**: Never commit `.env.local` to Git. It's already in `.gitignore`.

## Step 4: Run Database Schema

1. Go to your Supabase project dashboard
2. Navigate to **SQL Editor** (left sidebar)
3. Click **New Query**
4. Copy the entire contents of `supabase/schema.sql`
5. Paste into the SQL editor
6. Click **Run** (or press Ctrl/Cmd + Enter)
7. Verify success: You should see "Success. No rows returned"

## Step 5: Configure Authentication Providers

### Email/Password (Default - Already Enabled)

Email/password auth is enabled by default. No additional configuration needed.

### Social OAuth (Optional - For Future Integration)

To enable social login providers:

1. Go to **Authentication** → **Providers** in Supabase dashboard
2. Enable the providers you want (Google, Facebook, Twitter, etc.)
3. For each provider, you'll need to:
   - Create an OAuth app in that provider's developer console
   - Get Client ID and Client Secret
   - Add them to Supabase
   - Configure redirect URLs

**Redirect URL format**: `https://your-project-id.supabase.co/auth/v1/callback`

## Step 6: Verify Setup

1. Restart your Next.js dev server:

```bash
npm run dev
```

2. Navigate to `http://localhost:3003/auth/signup`
3. Try creating an account with email/password
4. Check Supabase dashboard → **Authentication** → **Users** to see the new user

## Database Schema Overview

### Tables Created

- **`profiles`** — User profile data (extends auth.users)
- **`workspaces`** — User workspaces/teams
- **`social_connections`** — OAuth tokens for connected social accounts
- **`onboarding_data`** — User onboarding preferences and goals

### Row Level Security (RLS)

All tables have RLS enabled. Users can only access their own data.

### Automatic Triggers

- **`on_auth_user_created`** — Automatically creates a profile when a user signs up
- **`set_updated_at_*`** — Automatically updates `updated_at` timestamp on row updates

## Troubleshooting

### "Invalid API key" error

- Double-check your `.env.local` file has the correct keys
- Restart your dev server after changing `.env.local`

### "relation does not exist" error

- Make sure you ran the `schema.sql` in Supabase SQL Editor
- Check for any SQL errors in the Supabase dashboard

### Users not appearing in database

- Check that the `on_auth_user_created` trigger was created successfully
- Verify RLS policies are set up correctly

### Authentication not working

- Clear browser cookies and localStorage
- Check browser console for errors
- Verify middleware is running (check `src/middleware.ts`)

## Next Steps

After Supabase is set up:

1. ✅ Email/password authentication works
2. ⏳ Integrate social OAuth providers (Meta, Google, X, LinkedIn)
3. ⏳ Build API routes for posting to social platforms
4. ⏳ Sync real analytics data from connected accounts

## Security Best Practices

- ✅ Never commit `.env.local` to Git
- ✅ Use `NEXT_PUBLIC_*` prefix only for client-safe variables
- ✅ Keep `SUPABASE_SERVICE_ROLE_KEY` secret (server-only)
- ⚠️ In production, encrypt `access_token` and `refresh_token` in `social_connections` table
- ⚠️ Enable 2FA for your Supabase account
- ⚠️ Set up database backups in Supabase dashboard

## Resources

- [Supabase Docs](https://supabase.com/docs)
- [Supabase Auth with Next.js](https://supabase.com/docs/guides/auth/server-side/nextjs)
- [Row Level Security](https://supabase.com/docs/guides/auth/row-level-security)
