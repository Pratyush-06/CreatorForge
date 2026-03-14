
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkUserAndConnections() {
  const { data: profiles, error: pError } = await supabase
    .from('profiles')
    .select('id, email');

  console.log('Profiles in DB:', JSON.stringify(profiles, null, 2));

  const { data: connections, error: cError } = await supabase
    .from('social_connections')
    .select('user_id, platform');

  console.log('Connections mapped to users:', JSON.stringify(connections, null, 2));
}

checkUserAndConnections();
