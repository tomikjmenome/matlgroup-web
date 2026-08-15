import { existsSync } from 'node:fs';

import type { Config } from 'drizzle-kit';

/* Migrace se generují do src/db/migrations a pouštějí se přes
   `npm run db:migrate`.

   .env se načítá tady, ne přes dotenv-cli: `process.loadEnvFile` je od
   Node 20.12 zabudované, takže to nepotřebuje závislost ani zvláštní tvar
   npm skriptu. Ve Dockeru soubor není a proměnné dodá compose — proto
   `existsSync`, jinak by to spadlo na chybějícím souboru. */
if (existsSync('.env')) {
  process.loadEnvFile('.env');
}

if (!process.env.DATABASE_URL) {
  throw new Error(
    'Chybí DATABASE_URL. Zkopíruj .env.example na .env a doplň připojení k databázi.'
  );
}

export default {
  schema: './src/db/schema.ts',
  out: './src/db/migrations',
  dialect: 'postgresql',
  dbCredentials: { url: process.env.DATABASE_URL },
  /* verbose: vypíše SQL, které se chystá pustit.
     strict: zeptá se před destruktivní změnou — ať `db:push` omylem
     nezahodí tabulku s poptávkami. */
  verbose: true,
  strict: true,
} satisfies Config;
