import { createClient } from '@supabase/supabase-js';

// Both values are public: they ship in the website, and the database's access rules decide what they can do.
// Never put a secret or service_role key here.
export const supabase = createClient(
  'https://sacllxyytxwwqnikevzt.supabase.co',
  'sb_publishable_uETEFilPQXaQVbve_CUt1g_fWCZcB4N',
);
