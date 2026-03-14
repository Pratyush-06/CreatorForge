
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function listTables() {
  const { data, error } = await supabase
    .rpc('get_tables'); // This might not exist, alternative below

  if (error) {
    console.log('RPC failed, trying raw query...');
    const { data: qData, error: qError } = await supabase
      .from('pg_tables') // Usually restricted
      .select('tablename')
      .eq('schemaname', 'public');
      
    if (qError) {
      // Last resort: try to just select from common tables
      const tables = ['profiles', 'workspaces', 'social_connections', 'notifications', 'conversations', 'messages', 'posts', 'scheduled_posts'];
      for (const table of tables) {
        const { error: tError } = await supabase.from(table).select('*', { count: 'exact', head: true });
        console.log(`Table ${table}: ${tError ? 'MISSING (' + tError.message + ')' : 'PRESENT'}`);
      }
    } else {
      console.log('Tables:', qData.map(t => t.tablename).join(', '));
    }
  } else {
    console.log('Tables:', data);
  }
}

listTables();
