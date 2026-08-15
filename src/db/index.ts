import 'server-only';

import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';

import * as schema from './schema';

/* ============================================================
   Připojení k databázi.

   `server-only` je tu schválně: kdyby tenhle modul někdo omylem
   importoval z klientské komponenty, build spadne. Bez toho by se
   connection string zabalil do JS pro prohlížeč.

   Ve vývoji drží Next mezi hot-reloady modul v paměti jen někdy —
   při každé úpravě by jinak vznikl nový pool a Postgres by po pár
   desítkách reloadů začal odmítat spojení (`too many clients`).
   Proto se klient schová na globalThis a znovu se použije.
   ============================================================ */

const url = process.env.DATABASE_URL;

if (!url) {
  throw new Error(
    'Chybí DATABASE_URL. Zkopíruj .env.example na .env a doplň připojení k databázi.'
  );
}

const globalneUlozeny = globalThis as unknown as {
  __matlgroupSql?: ReturnType<typeof postgres>;
};

const sql =
  globalneUlozeny.__matlgroupSql ??
  postgres(url, {
    /* Web běží v jednom procesu a dotazy jsou krátké — malý pool stačí
       a na 4GB VPS se s Postgresem nepohádá o paměť. */
    max: 10,
    idle_timeout: 20,
    connect_timeout: 10,
  });

if (process.env.NODE_ENV !== 'production') {
  globalneUlozeny.__matlgroupSql = sql;
}

export const db = drizzle(sql, { schema });

/** Surový klient — pro seed a migrace, kde se Drizzle nehodí. */
export { sql };
export * from './schema';
