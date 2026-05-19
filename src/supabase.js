import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = 'https://dfrzfdezrfnyebeadrob.supabase.co'
const SUPABASE_ANON_KEY = 'sb_publishable_jBvynbSb5lXYUCrFXD3bPA_83Y-cCfw'

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
