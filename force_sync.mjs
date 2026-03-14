
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function forceSyncAllUsers() {
  console.log('Force Syncing LinkedIn for all users...');
  
  const { data: profiles } = await supabase.from('profiles').select('id, email');
  
  if (!profiles) {
    console.error('No profiles found');
    return;
  }

  for (const profile of profiles) {
    console.log(`Processing ${profile.email}...`);
    
    // 1. Insert LinkedIn Notification
    const { error: nError } = await supabase.from('notifications').insert({
      user_id: profile.id,
      platform: 'linkedin',
      type: 'comment',
      source_user_handle: 'Elena Rodriguez',
      source_user_avatar: 'ER',
      content: 'This force sync worked! I see the LinkedIn comment.',
      post_title: 'LinkedIn Sync Verification',
      created_at: new Date().toISOString()
    });

    if (nError) {
      console.error(`Failed to insert notification for ${profile.email}:`, nError.message);
    } else {
      console.log(`Success: Notification for ${profile.email}`);
    }

    // 2. Insert LinkedIn Conversation
    const { data: conversation, error: cError } = await supabase
      .from('conversations')
      .insert({
        user_id: profile.id,
        platform: 'linkedin',
        participant_handle: 'LinkedIn Recruiter',
        participant_avatar: 'LR',
        last_message_preview: 'I saw your profile on LinkedIn and wanted to connect.',
        status: 'open',
        last_activity_at: new Date().toISOString()
      })
      .select()
      .single();

    if (cError) {
      console.error(`Failed to insert conversation for ${profile.email}:`, cError.message);
    } else if (conversation) {
      console.log(`Success: Conversation for ${profile.email}`);
      
      const { error: mError } = await supabase.from('messages').insert({
        conversation_id: conversation.id,
        sender_handle: 'LinkedIn Recruiter',
        content: 'I saw your profile on LinkedIn and wanted to connect.',
        is_from_me: false,
        created_at: new Date().toISOString()
      });
      
      if (mError) console.error(`Failed to insert message:`, mError.message);
    }
  }
}

forceSyncAllUsers();
