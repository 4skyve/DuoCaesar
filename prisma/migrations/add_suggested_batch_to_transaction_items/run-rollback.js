const { PrismaClient } = require("@prisma/client");
const fs = require("fs");
const path = require("path");

function loadEnv() {
  const envPath = path.resolve(__dirname, "..", "..", ".env");
  if (!fs.existsSync(envPath)) return;

  const lines = fs
    .readFileSync(envPath, "utf8")
    .split(/\r?\n/)
    .filter(Boolean);

  for (const line of lines) {
    const match = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!match || process.env[match[1]]) continue;
    let [, key, value] = match;
    value = value.replace(/^['"]|['"]$/g, "");
    process.env[key] = value;
  }
}

async function main() {
  loadEnv();
  const p = new PrismaClient();

  try {
    const sqlPath = path.join(__dirname, "rollback.sql");
    const sql = fs.readFileSync(sqlPath, "utf8");
    const cleanSql = sql
      .replace(/--.*$/gm, "")
      .replace(/\/\*[\s\S]*?\*\//g, "");

    const statements = cleanSql
      .split(";")
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    for (const stmt of statements) {
      console.log("Executing rollback:", stmt.substring(0, 80) + "...");
      await p.$executeRawUnsafe(stmt);
      console.log("Done.");
    }

    const columns = await p.$queryRawUnsafe(
      `SELECT COLUMN_NAME
       FROM INFORMATION_SCHEMA.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE()
         AND TABLE_NAME = 'transaction_items'
         AND COLUMN_NAME = 'suggestedBatchId';`
    );

    if (columns.length !== 0) {
      throw new Error("suggestedBatchId still exists after rollback");
    }

    console.log("Rollback completed successfully.");
  } catch (e) {
    console.error("Rollback failed:", e.message);
    process.exitCode = 1;
  } finally {
    await p.$disconnect();
  }
}

main();
