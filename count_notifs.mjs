
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkNotifyCounts() {
  const { data: counts, error } = await supabase
    .from('notifications')
    .select('user_id');

  if (error) {
    console.error('Error:', error);
  } else {
    const table = {};
    counts.forEach(c => {
      table[c.user_id] = (table[c.user_id] || 0) + 1;
    });
    console.log('Notification counts per user:', table);
  }
}

checkNotifyCounts();
