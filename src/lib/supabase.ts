import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

export const hasSupabase = url.startsWith("https://") && key.length > 20;
export const supabase = hasSupabase ? createClient(url, key) : null;
