-- Team Collaboration Schema for CreatorForge

-- =====================================================
-- TEAM MEMBERS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.team_members (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  workspace_owner_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  display_name TEXT,
  role TEXT NOT NULL DEFAULT 'viewer', -- 'owner', 'editor', 'viewer'
  status TEXT NOT NULL DEFAULT 'active', -- 'active', 'removed'
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- TEAM INVITES TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.team_invites (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  workspace_owner_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  email TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'viewer',
  token TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'accepted', 'revoked'
  sent_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  accepted_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_invites ENABLE ROW LEVEL SECURITY;

-- Policies: workspace owner can manage their team
CREATE POLICY "Workspace owners can manage team members"
  ON public.team_members FOR ALL USING (auth.uid() = workspace_owner_id);

CREATE POLICY "Team members can view their team"
  ON public.team_members FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Workspace owners can manage invites"
  ON public.team_invites FOR ALL USING (auth.uid() = workspace_owner_id);

-- Allow anyone to read invites by token (for accepting)
CREATE POLICY "Anyone can read their own invites"
  ON public.team_invites FOR SELECT USING (true);
