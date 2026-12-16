import pg from 'pg'; import fs from 'node:fs';
const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
if (!url) { console.error('Set DATABASE_URL first.'); process.exit(1); }
const c = new pg.Client({ connectionString: url.replace('sslmode=require', 'sslmode=verify-full') }); await c.connect();
await c.query(fs.readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));
console.log('Database is up to date.'); await c.end();
