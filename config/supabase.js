const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_KEY;

if (!url || !url.startsWith('https://')) {
  console.error('❌ SUPABASE_URL belum diisi di file .env!');
  process.exit(1);
}
if (!key) {
  console.error('❌ SUPABASE_SERVICE_KEY belum diisi di file .env!');
  process.exit(1);
}

const supabase = createClient(url, key);

module.exports = supabase;
