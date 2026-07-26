import dotenv from "dotenv";
import { createClient } from "@supabase/supabase-js";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: resolve(__dirname, "../.env.local") });

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!url || !key) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
  process.exit(1);
}

const supabase = createClient(url, key);
const { count, error } = await supabase.from("coupons").select("id", { count: "exact", head: true });

if (error) {
  console.error("Verification failed:", error.message);
  if (error.code === "PGRST205") {
    console.error("The public.coupons table does not exist yet. Run the migration first.");
  }
  process.exit(1);
}

console.log(`public.coupons count: ${count ?? 0}`);
