import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";
import dotenv from "dotenv";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");

dotenv.config({ path: resolve(root, ".env.local") });

function projectRefFromUrl(url) {
  const match = url?.match(/https:\/\/([^.]+)\.supabase\.co/);
  return match?.[1] ?? null;
}

function resolveDatabaseUrl() {
  if (process.env.DATABASE_URL) {
    return process.env.DATABASE_URL;
  }

  const password = process.env.SUPABASE_DB_PASSWORD;
  const ref = projectRefFromUrl(process.env.NEXT_PUBLIC_SUPABASE_URL);

  if (password && ref) {
    return `postgresql://postgres:${encodeURIComponent(password)}@db.${ref}.supabase.co:5432/postgres`;
  }

  return null;
}

async function runSql(client, relativePath) {
  const sql = readFileSync(resolve(root, relativePath), "utf8");
  console.log(`Running ${relativePath}...`);
  await client.query(sql);
}

async function main() {
  const databaseUrl = resolveDatabaseUrl();

  if (!databaseUrl) {
    console.error(
      "Missing database credentials. Set DATABASE_URL or SUPABASE_DB_PASSWORD in .env.local",
    );
    process.exit(1);
  }

  const client = new pg.Client({
    connectionString: databaseUrl,
    ssl: { rejectUnauthorized: false },
  });

  await client.connect();

  try {
    await runSql(client, "supabase/migrations/20260326120000_create_coupons.sql");
    await runSql(client, "supabase/migrations/20260326120001_seed_coupons.sql");

    const { rows } = await client.query("SELECT count(*)::int AS count FROM public.coupons");
    console.log(`Done. public.coupons count: ${rows[0].count}`);
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error("Migration failed:", error.message);
  process.exit(1);
});
