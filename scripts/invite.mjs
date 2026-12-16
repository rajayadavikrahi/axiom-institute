// node scripts/invite.mjs "Name" email role   -> prints a one-time login link path (valid 7 days)
import pg from 'pg'; import { createHash, randomBytes } from 'node:crypto';
const [name, email, role] = process.argv.slice(2), token = randomBytes(32).toString('hex');
const c = new pg.Client({ connectionString: process.env.DATABASE_URL.replace('sslmode=require', 'sslmode=verify-full') }); await c.connect();
await c.query(`insert into admins (name, email, role, invite_hash, invite_expires) values ($1, $2, $3, $4, now() + interval '7 days')
  on conflict (email) do update set role = excluded.role, invite_hash = excluded.invite_hash, invite_expires = excluded.invite_expires`, [name, email.toLowerCase(), role, createHash('sha256').update(token).digest('hex')]);
console.log(`/admin/invite?key=${token}`); await c.end();
