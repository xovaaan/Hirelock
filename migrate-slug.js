// One-off migration script: Add slug column to jobs table
const { neon } = require("@neondatabase/serverless");
require('dotenv').config();

const DATABASE_URL = process.env.DATABASE_URL;

async function migrate() {
  const sql = neon(DATABASE_URL);

  try {
    // Add slug column if it doesn't exist
    await sql`ALTER TABLE "jobs" ADD COLUMN IF NOT EXISTS "slug" text`;
    console.log("✅ Added slug column");

    // Create unique index (handles nulls properly - NULLs are not equal in SQL)
    await sql`CREATE UNIQUE INDEX IF NOT EXISTS "jobs_slug_unique" ON "jobs" ("slug") WHERE "slug" IS NOT NULL`;
    console.log("✅ Created partial unique index on slug (only for non-null values)");

    console.log("✅ Migration complete!");
  } catch (err) {
    console.error("❌ Migration failed:", err.message);
    process.exit(1);
  }
}

migrate();