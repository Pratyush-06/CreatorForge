-- Scheduled Posts Table for CreatorForge
-- Run this in your Supabase SQL Editor

-- =====================================================
-- SCHEDULED_POSTS TABLE
-- =====================================================
-- Stores posts scheduled for future publishing
CREATE TABLE IF NOT EXISTS public.scheduled_posts (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  platforms TEXT[] NOT NULL, -- Array of platform names
  content TEXT NOT NULL,
  media_urls TEXT[], -- Array of media URLs
  scheduled_for TIMESTAMP WITH TIME ZONE NOT NULL,
  status TEXT DEFAULT 'scheduled', -- 'scheduled', 'publishing', 'published', 'failed', 'cancelled'
  published_post_ids JSONB, -- Map of platform -> post_id after publishing
  error_message TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.scheduled_posts ENABLE ROW LEVEL SECURITY;

-- Scheduled posts policies
CREATE POLICY "Users can view their own scheduled posts"
  ON public.scheduled_posts FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own scheduled posts"
  ON public.scheduled_posts FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own scheduled posts"
  ON public.scheduled_posts FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own scheduled posts"
  ON public.scheduled_posts FOR DELETE
  USING (auth.uid() = user_id);

-- Create indexes for faster queries
CREATE INDEX IF NOT EXISTS scheduled_posts_user_id_idx ON public.scheduled_posts(user_id);
CREATE INDEX IF NOT EXISTS scheduled_posts_status_idx ON public.scheduled_posts(status);
CREATE INDEX IF NOT EXISTS scheduled_posts_scheduled_for_idx ON public.scheduled_posts(scheduled_for);

-- Trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_scheduled_posts_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_updated_at_scheduled_posts ON public.scheduled_posts;
CREATE TRIGGER set_updated_at_scheduled_posts
  BEFORE UPDATE ON public.scheduled_posts
  FOR EACH ROW
  EXECUTE FUNCTION update_scheduled_posts_updated_at();
