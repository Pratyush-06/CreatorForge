
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkRecentActivity() {
  console.log('--- LATEST NOTIFICATIONS ---');
  const { data: notifs, error: nError } = await supabase
    .from('notifications')
    .select('id, user_id, platform, type, content, created_at')
    .order('created_at', { ascending: false })
    .limit(5);

  if (nError) {
    console.error('Error fetching notifications:', nError);
  } else {
    console.table(notifs);
  }

  console.log('\n--- LATEST CONVERSATIONS ---');
  const { data: convs, error: cError } = await supabase
    .from('conversations')
    .select('id, user_id, platform, participant_handle, last_activity_at')
    .order('last_activity_at', { ascending: false })
    .limit(5);

  if (cError) {
    console.error('Error fetching conversations:', cError);
  } else {
    console.table(convs);
  }
}

checkRecentActivity();
