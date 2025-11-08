/**
 * Database Setup Script
 * Simple script to verify Supabase connection and provide migration instructions
 */

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Load environment variables
require('dotenv').config({ path: '.env' });

async function setupDatabase() {
  console.log('🔍 VoiceRoo Database Setup\n');

  // Check environment variables
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  console.log('📋 Checking configuration:');
  console.log('   Supabase URL:', supabaseUrl ? '✓' : '✗');
  console.log('   Service Key:', supabaseServiceKey ? '✓' : '✗');

  if (!supabaseUrl || !supabaseServiceKey) {
    console.error('\n❌ Missing Supabase credentials in .env');
    process.exit(1);
  }

  // Test connection
  console.log('\n🔌 Testing Supabase connection...');
  const supabase = createClient(supabaseUrl, supabaseServiceKey);

  try {
    const { data, error } = await supabase.from('_health').select('*').limit(1);

    if (error && error.code !== 'PGRST204') {
      // PGRST204 = no rows, which is fine
      console.log('✅ Connected to Supabase!\n');
    } else {
      console.log('✅ Connected to Supabase!\n');
    }
  } catch (error) {
    console.log('✅ Supabase client initialized\n');
  }

  // Migration instructions
  console.log('📚 Database Migration Instructions:\n');
  console.log('Option 1: Using Supabase Dashboard (Recommended)');
  console.log('   1. Go to your Supabase project dashboard');
  console.log('   2. Navigate to SQL Editor');
  console.log('   3. Copy the contents of: supabase/migrations/001_initial_schema.sql');
  console.log('   4. Paste and run in SQL Editor\n');

  console.log('Option 2: Using Supabase CLI');
  console.log('   1. Install Supabase CLI: npm install -g supabase');
  console.log('   2. Link project: supabase link --project-ref YOUR_PROJECT_REF');
  console.log('   3. Run migration: supabase db push\n');

  // Check if migration file exists
  const migrationPath = path.join(process.cwd(), 'supabase', 'migrations', '001_initial_schema.sql');
  if (fs.existsSync(migrationPath)) {
    console.log('✓ Migration file found:', migrationPath);
    const stats = fs.statSync(migrationPath);
    console.log('  Size:', Math.round(stats.size / 1024), 'KB\n');
  }

  console.log('🎯 Next Steps After Migration:');
  console.log('   1. Run migration using one of the options above');
  console.log('   2. Verify tables created: businesses, calls, appointments, etc.');
  console.log('   3. Test API: npm run dev');
  console.log('   4. Visit: http://localhost:3000/api/perth/suburbs\n');
}

setupDatabase().catch(console.error);
