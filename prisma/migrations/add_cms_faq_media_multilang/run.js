const { PrismaClient } = require('@prisma/client');
const fs = require('fs');

const p = new PrismaClient();

async function main() {
  try {
    const sql = fs.readFileSync('prisma/migrations/add_cms_faq_media_multilang/migration.sql', 'utf8');
    const statements = sql
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0 && !s.startsWith('--'));

    for (const stmt of statements) {
      console.log('Executing:', stmt.substring(0, 70) + '...');
      await p.$executeRawUnsafe(stmt);
      console.log('Done.');
    }
    console.log('Migration completed successfully.');
  } catch (e) {
    console.error('Migration failed:', e.message);
    process.exit(1);
  } finally {
    await p.$disconnect();
  }
}

main();