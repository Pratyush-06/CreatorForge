-- Notifications & Messages Schema for CreatorForge

-- =====================================================
-- NOTIFICATIONS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  platform TEXT NOT NULL,
  type TEXT NOT NULL, -- 'comment', 'mention', 'reaction', 'repost'
  source_user_handle TEXT NOT NULL,
  source_user_avatar TEXT,
  content TEXT NOT NULL,
  post_title TEXT,
  is_read BOOLEAN DEFAULT FALSE,
  metadata JSONB, -- For platform-specific IDs or links
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- CONVERSATIONS & MESSAGES TABLES
-- =====================================================
CREATE TABLE IF NOT EXISTS public.conversations (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  platform TEXT NOT NULL,
  participant_handle TEXT NOT NULL,
  participant_avatar TEXT,
  last_message_preview TEXT,
  last_activity_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  status TEXT DEFAULT 'open', -- 'open', 'resolved', 'snoozed'
  unread_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.messages (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  conversation_id UUID REFERENCES public.conversations(id) ON DELETE CASCADE NOT NULL,
  sender_handle TEXT NOT NULL, -- The handle or 'me'
  content TEXT NOT NULL,
  is_from_me BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Users can view their own notifications"
  ON public.notifications FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can view their own conversations"
  ON public.conversations FOR SELECT USING (auth.uid() = user_id);

-- Messages are viewed through conversations
CREATE POLICY "Users can view messages in their conversations"
  ON public.messages FOR SELECT 
  USING (
    EXISTS (
      SELECT 1 FROM public.conversations 
      WHERE id = conversation_id AND user_id = auth.uid()
    )
  );

-- Allow inserts for testing/simulation (in a real app, backend would handle this)
CREATE POLICY "Users can manage their own notifications"
  ON public.notifications FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage their own conversations"
  ON public.conversations FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage messages"
  ON public.messages FOR ALL 
  USING (
    EXISTS (
      SELECT 1 FROM public.conversations 
      WHERE id = conversation_id AND user_id = auth.uid()
    )
  );
