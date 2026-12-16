// A throwaway Postgres for local development, stored in .localdb
import { PGlite } from '@electric-sql/pglite'; import { PGLiteSocketServer } from '@electric-sql/pglite-socket';
const db = await PGlite.create('./.localdb');
await new PGLiteSocketServer({ db, port: 5544, host: '127.0.0.1', maxConnections: 10 }).start();
console.log('Local database: postgres://postgres:postgres@127.0.0.1:5544/postgres');
