
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase credentials in process.env');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkConnections() {
  console.log('Using Supabase URL:', supabaseUrl);
  
  const { data, error } = await supabase
    .from('social_connections')
    .select('*');

  if (error) {
    console.error('Error fetching connections:', error);
  } else {
    console.log('Social Connections Found:', data?.length || 0);
    if (data && data.length > 0) {
      console.log('Platforms:', data.map(c => c.platform).join(', '));
    }
  }

  const { data: notifications, error: nError, count } = await supabase
    .from('notifications')
    .select('*', { count: 'exact', head: true });

  if (nError) {
    console.error('Error fetching notifications:', nError);
  } else {
    console.log('Total Notification Count in DB:', count);
  }
}

checkConnections();
