
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkNotifications() {
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .limit(10)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching notifications:', error);
  } else {
    console.log('Recent Notifications:', JSON.stringify(data, null, 2));
  }
}

checkNotifications();
