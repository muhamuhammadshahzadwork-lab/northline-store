
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.https://qcobdoezvipdnnfjdbvi.supabase.co;
const supabaseKey = import.meta.env.sb_publishable_TpPqcrAJJxNgvs2YkjCrdA_s-HCOFj3;

if (!supabaseUrl || !supabaseKey) {
  throw new Error("Supabase environment variables are missing.");
}

export const supabase = createClient(supabaseUrl, supabaseKey);
