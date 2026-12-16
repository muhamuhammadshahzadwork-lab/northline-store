
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://qcobdoezvipdnnfdbvi.supabase.co";

const supabaseKey = "sb_publishable_TpPqcrAJJxNgvs2YkjCrdA_s-HCOFj3";

export const supabase = createClient(
  supabaseUrl,
  supabaseKey
);
