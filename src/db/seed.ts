/* ============================================================
   Seed databáze.

   Pouštět: npm run db:seed          (doplní, co chybí)
            npm run db:seed -- --force   (smaže galerii a naplní ji znovu)

   Bezpečnostní pravidlo: realizace se plní JEN když je tabulka prázdná.
   Kdyby klient během ukázky přidal realizaci a někdo pak pustil seed
   znovu, nesmí o ni přijít. Přepsat jde vědomě přes --force.

   Číselník služeb se plní z src/lib/sluzby.ts, protože ten zůstává
   jediným zdrojem pravdy o tom, které služby existují (CLAUDE.md).
   ============================================================ */

import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

if (existsSync('.env')) {
  process.loadEnvFile('.env');
}

import { hash as argonHash } from '@node-rs/argon2';
import { count, eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';

import { ARGON_NASTAVENI } from '../lib/auth-hash';
import { SLUZBY } from '../lib/sluzby';
import {
  blokMedia,
  bloky,
  media,
  realizace,
  sluzby,
  users,
  znacky,
  type MediaVarianty,
} from './schema';

const force = process.argv.includes('--force');

/* Vlastní připojení, ne to z src/db/index.ts — ten má `import 'server-only'`,
   což Next aliasuje na svůj interní stub, ale pod tsx se to nedá přeložit.
   Seed je krátkoběžný skript, takže mu stačí jediné spojení. */
if (!process.env.DATABASE_URL) {
  throw new Error(
    'Chybí DATABASE_URL. Zkopíruj .env.example na .env a doplň připojení k databázi.'
  );
}

const sql = postgres(process.env.DATABASE_URL, { max: 1 });
const db = drizzle(sql);

/* Tvar src/data/galerie.json — jen to, co seed potřebuje. */
type JsonFoto = { src: string; alt: string };
type JsonBlok =
  | { typ: 'text'; h?: string; t: string }
  | { typ: 'foto'; src: string; alt: string; popisek?: string }
  | { typ: 'fotky'; popisek?: string; polozky: JsonFoto[] }
  | { typ: 'ba'; popisek?: string; before: JsonFoto; after: JsonFoto };
type JsonRealizace = {
  slug: string;
  titulek: string;
  sluzba: string;
  znacka: string | null;
  model: string | null;
  rok: number | null;
  datum: string | null;
  featured: boolean;
  demo?: boolean;
  popis: string | null;
  nahled: JsonFoto | null;
  obsah: JsonBlok[];
};

function log(zprava: string) {
  console.log(`  ${zprava}`);
}

/* ---------- služby ---------- */

async function seedSluzby() {
  for (const [i, s] of SLUZBY.entries()) {
    await db
      .insert(sluzby)
      .values({ slug: s.slug, nazev: s.h, poradi: i })
      /* Název i pořadí se řídí sluzby.ts — když se tam změní, DB se
         dorovná, ať se číselník nerozejde se zdrojem pravdy. */
      .onConflictDoUpdate({
        target: sluzby.slug,
        set: { nazev: s.h, poradi: i },
      });
  }
  log(`služby: ${SLUZBY.length}`);
}

/* ---------- značky ---------- */

async function seedZnacky(data: JsonRealizace[]) {
  const nazvy = [...new Set(data.map((r) => r.znacka).filter((z): z is string => !!z))];
  for (const nazev of nazvy) {
    await db.insert(znacky).values({ nazev }).onConflictDoNothing();
  }
  log(`značky: ${nazvy.length}`);
}

/* ---------- admin účet ---------- */

async function seedAdmin() {
  const email = process.env.SEED_ADMIN_EMAIL;
  const heslo = process.env.SEED_ADMIN_PASSWORD;

  if (!email || !heslo) {
    log('admin: přeskočeno — chybí SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD v .env');
    return;
  }
  if (heslo.length < 10) {
    throw new Error('SEED_ADMIN_PASSWORD musí mít aspoň 10 znaků.');
  }

  const uz = await db.select({ id: users.id }).from(users).where(eq(users.email, email));
  if (uz.length > 0) {
    log(`admin: ${email} už existuje, heslo neměním`);
    return;
  }

  await db.insert(users).values({
    email,
    jmeno: 'Správce',
    hash: await argonHash(heslo, ARGON_NASTAVENI),
    role: 'superadmin',
    /* Vynucená změna hesla při prvním přihlášení — AI-PLAN §M6. */
    mustChangePassword: true,
  });
  log(`admin: ${email} založen (heslo se změní při prvním přihlášení)`);
}

/* ---------- galerie ---------- */

/** Cesty v JSON jsou bez úvodního lomítka; v DB to držíme stejně. */
const normalizujCestu = (src: string) => src.replace(/^\/+/, '');

async function vlozMedium(foto: JsonFoto): Promise<number> {
  /* Varianty jsou prázdné schválně: tyhle fotky do repa přišly hotové,
     sharp pipeline jimi nikdy neprošla. Až je někdo znovu nahraje
     adminem, varianty se dopočítají. */
  const varianty: MediaVarianty = {};
  const [radek] = await db
    .insert(media)
    .values({ cesta: normalizujCestu(foto.src), altText: foto.alt, varianty })
    .returning({ id: media.id });
  return radek.id;
}

async function seedGalerie(data: JsonRealizace[]) {
  const [{ pocet }] = await db.select({ pocet: count() }).from(realizace);

  if (pocet > 0 && !force) {
    log(`galerie: ${pocet} realizací už v DB — nechávám být (--force přepíše)`);
    return;
  }

  if (pocet > 0 && force) {
    /* bloky, blok_media a náhledy odejdou přes ON DELETE CASCADE,
       osiřelá media se uklidí zvlášť. */
    await db.delete(realizace);
    await db.delete(media);
    log(`galerie: --force, smazáno ${pocet} realizací`);
  }

  const sluzbyMapa = new Map(
    (await db.select({ id: sluzby.id, slug: sluzby.slug }).from(sluzby)).map((s) => [
      s.slug,
      s.id,
    ])
  );
  const znackyMapa = new Map(
    (await db.select({ id: znacky.id, nazev: znacky.nazev }).from(znacky)).map((z) => [
      z.nazev,
      z.id,
    ])
  );

  let blokuCelkem = 0;

  for (const [i, r] of data.entries()) {
    const sluzbaId = sluzbyMapa.get(r.sluzba);
    if (!sluzbaId) {
      throw new Error(
        `Realizace "${r.slug}" má neznámou službu "${r.sluzba}". ` +
          `Povolené jsou slugy z src/lib/sluzby.ts.`
      );
    }

    const nahledMediaId = r.nahled ? await vlozMedium(r.nahled) : null;

    const [vlozena] = await db
      .insert(realizace)
      .values({
        slug: r.slug,
        titulek: r.titulek,
        sluzbaId,
        znackaId: r.znacka ? (znackyMapa.get(r.znacka) ?? null) : null,
        model: r.model,
        rokVyroby: r.rok,
        datumRealizace: r.datum,
        popis: r.popis,
        nahledMediaId,
        featured: r.featured,
        poradi: i,
        publikovano: true,
        demo: r.demo ?? false,
      })
      .returning({ id: realizace.id });

    for (const [j, blok] of (r.obsah ?? []).entries()) {
      const [vlozenyBlok] = await db
        .insert(bloky)
        .values({
          realizaceId: vlozena.id,
          poradi: j,
          typ: blok.typ,
          h: blok.typ === 'text' ? (blok.h ?? null) : null,
          t: blok.typ === 'text' ? blok.t : null,
          popisek: blok.typ === 'text' ? null : (blok.popisek ?? null),
        })
        .returning({ id: bloky.id });

      blokuCelkem++;

      if (blok.typ === 'foto') {
        const id = await vlozMedium({ src: blok.src, alt: blok.alt });
        await db.insert(blokMedia).values({ blokId: vlozenyBlok.id, mediaId: id, poradi: 0 });
      } else if (blok.typ === 'fotky') {
        for (const [k, foto] of blok.polozky.entries()) {
          const id = await vlozMedium(foto);
          await db
            .insert(blokMedia)
            .values({ blokId: vlozenyBlok.id, mediaId: id, poradi: k });
        }
      } else if (blok.typ === 'ba') {
        const beforeId = await vlozMedium(blok.before);
        const afterId = await vlozMedium(blok.after);
        await db.insert(blokMedia).values([
          { blokId: vlozenyBlok.id, mediaId: beforeId, role: 'before', poradi: 0 },
          { blokId: vlozenyBlok.id, mediaId: afterId, role: 'after', poradi: 1 },
        ]);
      }
    }
  }

  log(`galerie: ${data.length} realizací, ${blokuCelkem} bloků obsahu`);
}

/* ---------- běh ---------- */

async function main() {
  console.log(force ? '\nSeed (--force)\n' : '\nSeed\n');

  const soubor = path.join(process.cwd(), 'src/data/galerie.json');
  const json = JSON.parse(await readFile(soubor, 'utf8')) as {
    realizace: JsonRealizace[];
  };

  await seedSluzby();
  await seedZnacky(json.realizace);
  await seedAdmin();
  await seedGalerie(json.realizace);

  /* Ceníky a FAQ zatím žijí zadrátované v JSX šesti stránek služeb.
     Vytáhnou se do cenik_sekce / cenik_polozky / faq až s editací
     v adminu — do té doby by je seed neměl odkud vzít. */
  log('ceníky a FAQ: zatím ve stránkách služeb, čekají na vlastní krok');

  console.log('\nHotovo.\n');
}

main()
  .then(() => sql.end())
  .catch(async (chyba) => {
    console.error('\nSeed spadl:', chyba instanceof Error ? chyba.message : chyba);
    await sql.end();
    process.exit(1);
  });
