import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://vkhyqoniqvkirepotdql.supabase.co';
const SUPABASE_KEY = 'sb_publishable_cbUtlrnM9i881a9PWhb4hQ_odt3HgHK';

export const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);
