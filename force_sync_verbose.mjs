
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

console.log('--- DEBUG INFO ---');
console.log('Supabase URL:', supabaseUrl);
console.log('Key length:', supabaseKey?.length);
console.log('Key starts with:', supabaseKey?.substring(0, 10));

if (!supabaseUrl || !supabaseKey) {
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function forceSyncAllUsers() {
  console.log('--- FETCHING PROFILES ---');
  const { data: profiles, error: pError } = await supabase.from('profiles').select('id, email');
  
  if (pError) {
    console.error('Error fetching profiles:', pError);
    return;
  }

  if (!profiles || profiles.length === 0) {
    console.warn('No profiles found in the profiles table.');
    return;
  }

  console.log(`Found ${profiles.length} profiles.`);

  for (const profile of profiles) {
    console.log(`\nProcessing ${profile.email} (${profile.id})...`);
    
    // 1. Insert LinkedIn Notification
    const { data: nData, error: nError } = await supabase.from('notifications').insert({
      user_id: profile.id,
      platform: 'linkedin',
      type: 'comment',
      source_user_handle: 'Elena Rodriguez',
      source_user_avatar: 'ER',
      content: 'I see the LinkedIn comment correctly now!',
      post_title: 'LinkedIn API Test',
      created_at: new Date().toISOString()
    }).select();

    if (nError) {
      console.error(`  Notification Error:`, nError);
    } else {
      console.log(`  Notification inserted: ${nData?.[0]?.id}`);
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
      console.error(`  Conversation Error:`, cError);
    } else if (conversation) {
      console.log(`  Conversation created: ${conversation.id}`);
      
      const { error: mError } = await supabase.from('messages').insert({
        conversation_id: conversation.id,
        sender_handle: 'LinkedIn Recruiter',
        content: 'Hi! I saw your profile and I would love to chat about CreatorForge.',
        is_from_me: false,
        created_at: new Date().toISOString()
      });
      
      if (mError) {
        console.error(`  Message Error:`, mError);
      } else {
        console.log(`  Message inserted.`);
      }
    }
  }
}

forceSyncAllUsers();
