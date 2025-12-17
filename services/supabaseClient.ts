import { createClient } from '@supabase/supabase-js';

// Configuration Supabase
// Ces clés permettent à l'application de se connecter à votre projet "MobiSocialDB"
const supabaseUrl = 'https://jganchctnraoycycqbpt.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpnYW5jaGN0bnJhb3ljeWNxYnB0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU4NjQ2NzMsImV4cCI6MjA4MTQ0MDY3M30.s0Uvws58yuzrt0k0z4-ahmv44WTtT_dn9zRWRmpRV7Q';

if (!supabaseUrl || !supabaseKey) {
  console.warn("Supabase URL or Key is missing.");
}

export const supabase = createClient(supabaseUrl, supabaseKey);