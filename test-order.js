const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: 'c:\\Users\\VRND\\OneDrive\\Pictures\\eurica\\.env' });

const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_ANON_KEY);

async function check() {
  const { data, error } = await supabase.from('orders').select('*').limit(3).order('created_at', { ascending: false });
  if (error) {
    console.error(error);
  } else {
    console.log(JSON.stringify(data[0].items, null, 2));
  }
}

check();
