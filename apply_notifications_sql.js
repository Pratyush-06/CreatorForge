const { createClient } = require("@supabase/supabase-js");
const fs = require('fs');

const supabaseUrl = "https://jkbjhokuqkevjmlxvkdo.supabase.co";
const supabaseServiceKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImprYmpob2t1cWtldmptbHh2a2RvIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3MzQwMjEzMCwiZXhwIjoyMDg4OTc4MTMwfQ.JMozc99iivuUEr_sypvMyrJzMiVdI1GIIkcFn4dh3LI";

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function setupTables() {
  const sql = fs.readFileSync('c:\\CreatorForge\\supabase\\notifications_messages.sql', 'utf8');
  
  try {
    // Note: Supabase JS client doesn't have a direct 'query' method for raw SQL.
    // I will use an RPC call if available, or I'll have to rely on the user running it if I can't.
    // However, I can try to use the REST API directly or check if I can 'guess' the RPC.
    
    console.log("Attempting to run SQL via RPC...");
    const { error } = await supabase.rpc('exec_sql', { sql });
    
    if (error) {
       console.log("RPC exec_sql failed (expected if not setup). Error:", error.message);
       console.log("PLEASE RUN THE SQL MANUALLY IN SUPABASE SQL EDITOR:");
       console.log(sql);
    } else {
       console.log("Tables created successfully via RPC!");
    }
  } catch (err) {
    console.error("Critical error:", err.message);
  }
}

setupTables();
