/* ============================================================
   Drizzle schema — MatlGroup

   Vychází z AI-PLAN.md §3, ale v rozsahu, na kterém jsme se dohodli:
   galerie, poptávky, ceníky a FAQ. Vynechané entity z plánu
   (audit_log, nastaveni) tu schválně nejsou — až budou potřeba,
   přidají se migrací.

   Dvě odchylky od §3, obě vědomé:

   1. `sluzby` je JEN číselník pro cizí klíče. Zdroj pravdy o tom, které
      služby existují a v jakém jsou pořadí, zůstává `src/lib/sluzby.ts`
      (CLAUDE.md). Seed tabulku plní z něj, takže se nemůžou rozejít.

   2. Plán počítá s `media` jako plochým seznamem fotek u realizace.
      Galerie ale stojí na blokovém modelu (`obsah[]` — text, foto, fotky,
      before/after v libovolném pořadí) a tvar dat se měnit nesmí, protože
      na něm visí `/galerie/<slug>`. Plochý seznam neumí text mezi fotkami,
      proto: `bloky` drží pořadí a texty, `media` je registr nahraných
      souborů (tady žije NOT NULL alt text), `blok_media` je spojuje.
   ============================================================ */

import {
  boolean,
  date,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  serial,
  text,
  timestamp,
  varchar,
} from 'drizzle-orm/pg-core';

/* ---------- číselníky ---------- */

export const roleEnum = pgEnum('role', ['superadmin', 'admin', 'editor']);

/** Typy bloků obsahu realizace — musí odpovídat `Blok` v src/lib/galerie.ts. */
export const blokTypEnum = pgEnum('blok_typ', ['text', 'foto', 'fotky', 'ba']);

/** Role fotky v bloku: before/after u srovnání, jinak null. */
export const mediaRoleEnum = pgEnum('media_role', ['before', 'after']);

export const poptavkaStavEnum = pgEnum('poptavka_stav', [
  'nova',
  'v_reseni',
  'vyrizena',
  'spam',
]);

/* ---------- uživatelé a přihlášení ---------- */

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  jmeno: varchar('jmeno', { length: 120 }).notNull(),
  /** argon2id hash. Nikdy neposílat na klienta. */
  hash: text('hash').notNull(),
  role: roleEnum('role').notNull().default('editor'),
  mustChangePassword: boolean('must_change_password').notNull().default(true),
  /** TOTP se pro demo nepoužívá, sloupec drží místo pro AI-PLAN §M6. */
  totpSecret: text('totp_secret'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

/* Session token se do DB ukládá JEN jako hash — když někdo získá dump
   databáze, nesmí z něj umět přihlášené sessions obnovit. */
export const sessions = pgTable(
  'sessions',
  {
    tokenHash: text('token_hash').primaryKey(),
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    ip: varchar('ip', { length: 64 }),
    ua: text('ua'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('sessions_user_idx').on(t.userId)]
);

/* Rate limit loginu (AI-PLAN §M6: 5 pokusů / 15 min na IP i na účet).
   Držíme to v DB, ne v paměti procesu — v Dockeru se web restartuje a
   in-memory počítadlo by útočníkovi stačilo restartem vynulovat. */
export const loginPokusy = pgTable(
  'login_pokusy',
  {
    id: serial('id').primaryKey(),
    /** e-mail zadaný při pokusu, i když účet neexistuje */
    email: varchar('email', { length: 255 }),
    ip: varchar('ip', { length: 64 }),
    uspech: boolean('uspech').notNull(),
    kdy: timestamp('kdy', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('login_pokusy_kdy_idx').on(t.kdy)]
);

/* ---------- číselník služeb a značek ---------- */

export const sluzby = pgTable('sluzby', {
  id: serial('id').primaryKey(),
  slug: varchar('slug', { length: 64 }).notNull().unique(),
  nazev: varchar('nazev', { length: 120 }).notNull(),
  poradi: integer('poradi').notNull().default(0),
  /** Dodavatelské s.r.o. — čeká na majitele (AI-PLAN §6), proto nullable. */
  dodavatelIco: varchar('dodavatel_ico', { length: 16 }),
  dodavatelNazev: varchar('dodavatel_nazev', { length: 160 }),
});

export const znacky = pgTable('znacky', {
  id: serial('id').primaryKey(),
  nazev: varchar('nazev', { length: 80 }).notNull().unique(),
});

/* ---------- média ---------- */

/* Registr nahraných souborů. `varianty` drží výstup sharp pipeline
   (formát × šířka × cesta), ať se `srcset` skládá bez hádání.
   alt_text je NOT NULL schválně — AI-PLAN §5.5 chce constraint, ne UI hint. */
export const media = pgTable('media', {
  id: serial('id').primaryKey(),
  /** cesta k originálu přes lib/storage.ts, bez úvodního lomítka */
  cesta: text('cesta').notNull(),
  altText: text('alt_text').notNull(),
  sirka: integer('sirka'),
  vyska: integer('vyska'),
  varianty: jsonb('varianty').$type<MediaVarianty>().notNull().default({}),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

/** `{ avif: { 800: 'cesta.avif' }, webp: {...}, jpeg: {...} }` */
export type MediaVarianty = Partial<
  Record<'avif' | 'webp' | 'jpeg', Record<string, string>>
>;

/* ---------- galerie realizací ---------- */

export const realizace = pgTable(
  'realizace',
  {
    id: serial('id').primaryKey(),
    slug: varchar('slug', { length: 160 }).notNull().unique(),
    titulek: varchar('titulek', { length: 240 }).notNull(),
    sluzbaId: integer('sluzba_id')
      .notNull()
      .references(() => sluzby.id),
    znackaId: integer('znacka_id').references(() => znacky.id),
    model: varchar('model', { length: 120 }),
    rokVyroby: integer('rok_vyroby'),
    /** datum realizace — řadí galerii, bez data jde záznam na konec */
    datumRealizace: date('datum_realizace'),
    popis: text('popis'),
    nahledMediaId: integer('nahled_media_id').references(() => media.id, {
      onDelete: 'set null',
    }),
    featured: boolean('featured').notNull().default(false),
    /** ruční řazení v adminu; při shodě rozhoduje datum */
    poradi: integer('poradi').notNull().default(0),
    publikovano: boolean('publikovano').notNull().default(true),
    /** ukázkový záznam bez fotek — na dlaždici štítek UKÁZKA */
    demo: boolean('demo').notNull().default(false),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index('realizace_sluzba_idx').on(t.sluzbaId),
    index('realizace_datum_idx').on(t.datumRealizace),
  ]
);

/* Blok obsahu realizace. `poradi` je to podstatné — bloky se renderují
   v pořadí, v jakém tu stojí, takže text a fotky můžou být prostřídané.
   `h`/`t` plní typ `text`, `popisek` fotografické typy. */
export const bloky = pgTable(
  'bloky',
  {
    id: serial('id').primaryKey(),
    realizaceId: integer('realizace_id')
      .notNull()
      .references(() => realizace.id, { onDelete: 'cascade' }),
    poradi: integer('poradi').notNull().default(0),
    typ: blokTypEnum('typ').notNull(),
    /** volitelný mezinadpis u typu `text` */
    h: varchar('h', { length: 240 }),
    /** odstavce u typu `text`; prázdný řádek dělí odstavce */
    t: text('t'),
    popisek: text('popisek'),
  },
  (t) => [index('bloky_realizace_idx').on(t.realizaceId, t.poradi)]
);

export const blokMedia = pgTable(
  'blok_media',
  {
    blokId: integer('blok_id')
      .notNull()
      .references(() => bloky.id, { onDelete: 'cascade' }),
    mediaId: integer('media_id')
      .notNull()
      .references(() => media.id, { onDelete: 'cascade' }),
    /** before/after u typu `ba`, jinak null */
    role: mediaRoleEnum('role'),
    poradi: integer('poradi').notNull().default(0),
  },
  (t) => [
    primaryKey({ columns: [t.blokId, t.mediaId] }),
    index('blok_media_blok_idx').on(t.blokId, t.poradi),
  ]
);

/* ---------- ceníky ---------- */

export const cenikSekce = pgTable(
  'cenik_sekce',
  {
    id: serial('id').primaryKey(),
    sluzbaId: integer('sluzba_id')
      .notNull()
      .references(() => sluzby.id, { onDelete: 'cascade' }),
    nazev: varchar('nazev', { length: 240 }).notNull(),
    /** text nad tabulkou, např. vysvětlení rozsahu */
    uvod: text('uvod'),
    /** poznámka pod tabulkou */
    poznamka: text('poznamka'),
    poradi: integer('poradi').notNull().default(0),
  },
  (t) => [index('cenik_sekce_sluzba_idx').on(t.sluzbaId, t.poradi)]
);

/* Ceny jsou VŽDY bez DPH (CLAUDE.md §2) a drží se jako text, ne číslo —
   ceníky obsahují rozsahy („1 200–1 800"), „od“ i „dle rozsahu“, což se
   do numeric nevejde. `orientacni` řídí, jestli smí vzniknout schema.org
   Offer: u orientačních cen NESMÍ. */
export const cenikPolozky = pgTable(
  'cenik_polozky',
  {
    id: serial('id').primaryKey(),
    sekceId: integer('sekce_id')
      .notNull()
      .references(() => cenikSekce.id, { onDelete: 'cascade' }),
    nazev: varchar('nazev', { length: 240 }).notNull(),
    cena: varchar('cena', { length: 80 }).notNull(),
    jednotka: varchar('jednotka', { length: 80 }),
    poznamka: text('poznamka'),
    orientacni: boolean('orientacni').notNull().default(false),
    poradi: integer('poradi').notNull().default(0),
  },
  (t) => [index('cenik_polozky_sekce_idx').on(t.sekceId, t.poradi)]
);

/* ---------- FAQ ---------- */

export const faq = pgTable(
  'faq',
  {
    id: serial('id').primaryKey(),
    /** null = obecná otázka, nepatří ke konkrétní službě */
    sluzbaId: integer('sluzba_id').references(() => sluzby.id, { onDelete: 'cascade' }),
    otazka: text('otazka').notNull(),
    odpoved: text('odpoved').notNull(),
    poradi: integer('poradi').notNull().default(0),
    publikovano: boolean('publikovano').notNull().default(true),
  },
  (t) => [index('faq_sluzba_idx').on(t.sluzbaId, t.poradi)]
);

/* ---------- poptávky ---------- */

/* Zdroj pravdy je DB, e-mail je jen notifikace (AI-PLAN §M5) — proto se
   ukládá vždy a `emailOdeslan` říká, jestli notifikace prošla. Adresa pro
   notifikace se od majitele pořád čeká, takže zatím zůstane false. */
export const poptavky = pgTable(
  'poptavky',
  {
    id: serial('id').primaryKey(),
    jmeno: varchar('jmeno', { length: 160 }).notNull(),
    telefon: varchar('telefon', { length: 40 }).notNull(),
    email: varchar('email', { length: 255 }),
    sluzbaId: integer('sluzba_id').references(() => sluzby.id),
    zprava: text('zprava'),
    znacka: varchar('znacka', { length: 80 }),
    model: varchar('model', { length: 120 }),
    stav: poptavkaStavEnum('stav').notNull().default('nova'),
    /** timestamp souhlasu, ne bool — GDPR chce vědět KDY byl dán */
    souhlasGdpr: timestamp('souhlas_gdpr', { withTimezone: true }).notNull(),
    souhlasNewsletter: boolean('souhlas_newsletter').notNull().default(false),
    /** ze které stránky poptávka přišla, např. `sluzby/antikoroze` */
    zdroj: varchar('zdroj', { length: 160 }),
    ip: varchar('ip', { length: 64 }),
    emailOdeslan: boolean('email_odeslan').notNull().default(false),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index('poptavky_stav_idx').on(t.stav),
    index('poptavky_created_idx').on(t.createdAt),
  ]
);

/** Retence poptávek v měsících (AI-PLAN §3). Mazání zatím nikdo nespouští —
 *  až bude cron, vezme si konstantu odsud. */
export const RETENCE_POPTAVEK_MESICU = 24;
