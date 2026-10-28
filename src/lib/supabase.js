import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_KEY;

// Without keys in .env the app still works on its own (no accounts, no teacher link).
export const supabase = url && key ? createClient(url, key) : null;
