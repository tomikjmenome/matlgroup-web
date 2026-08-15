import 'server-only';

import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';

import { and, eq, gt, lt, sql as raw } from 'drizzle-orm';
import { cookies } from 'next/headers';

import { db } from '@/db';
import { loginPokusy, sessions, users } from '@/db/schema';

/* ============================================================
   Sessions — vlastní, databázové (AI-PLAN.md §1: NE NextAuth).

   Token se vygeneruje náhodně, do cookie jde v původní podobě a do
   databáze JEN jako SHA-256 hash. Dokumentace Next mluví o šifrování
   session ID; hash náhodného tokenu je pro tenhle účel lepší — z dumpu
   databáze se přihlášené sessions nedají obnovit a není co odšifrovat,
   protože klíč nikde neleží.

   Token není potřeba hashovat argonem: je to 32 náhodných bajtů, ne
   heslo. Slovníkový útok na něj nemá co zkoušet, takže SHA-256 stačí
   a je rychlá i při každém requestu.
   ============================================================ */

const COOKIE = 'mg_session';
const PLATNOST_DNU = 7;

/** 5 pokusů / 15 minut na IP i na účet (AI-PLAN §M6). */
const LIMIT_POKUSU = 5;
const OKNO_MINUT = 15;

const zahashuj = (token: string) => createHash('sha256').update(token).digest('hex');

/* ---------- vytvoření a zrušení ---------- */

export async function vytvorSession(userId: number, ip?: string, ua?: string) {
  const token = randomBytes(32).toString('base64url');
  const expiresAt = new Date(Date.now() + PLATNOST_DNU * 24 * 60 * 60 * 1000);

  await db.insert(sessions).values({
    tokenHash: zahashuj(token),
    userId,
    expiresAt,
    ip: ip?.slice(0, 64),
    ua: ua?.slice(0, 500),
  });

  const cookieStore = await cookies();
  cookieStore.set(COOKIE, token, {
    httpOnly: true,
    /* Na localhostu běží demo po HTTP — se Secure by se cookie vůbec
       nenastavila a přihlášení by tiše nefungovalo. Na produkci je HTTPS
       povinné, tam Secure platí. */
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    expires: expiresAt,
  });

  return token;
}

export async function zrusSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE)?.value;

  if (token) {
    await db.delete(sessions).where(eq(sessions.tokenHash, zahashuj(token)));
  }
  cookieStore.delete(COOKIE);
}

/* ---------- načtení ---------- */

export type PrihlasenyUzivatel = {
  id: number;
  email: string;
  jmeno: string;
  role: 'superadmin' | 'admin' | 'editor';
  mustChangePassword: boolean;
};

/** Vrátí uživatele podle cookie, nebo null. Nikdy nevyhazuje. */
export async function nactiSession(): Promise<PrihlasenyUzivatel | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE)?.value;
  if (!token) return null;

  const [radek] = await db
    .select({
      id: users.id,
      email: users.email,
      jmeno: users.jmeno,
      role: users.role,
      mustChangePassword: users.mustChangePassword,
    })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(
      and(
        eq(sessions.tokenHash, zahashuj(token)),
        /* Expiraci řeší dotaz, ne aplikace — jinak by prošla session,
           která je po platnosti, kdyby úklid neproběhl. */
        gt(sessions.expiresAt, new Date())
      )
    )
    .limit(1);

  return radek ?? null;
}

/** Smaže prošlé sessions. Volá se po přihlášení, cron na to není potřeba. */
export async function uklidProsleSessions() {
  await db.delete(sessions).where(lt(sessions.expiresAt, new Date()));
}

/* ---------- rate limit přihlašování ---------- */

/** true = smí zkusit, false = překročil limit a má počkat. */
export async function smiZkusitPrihlaseni(email: string, ip?: string) {
  const od = new Date(Date.now() - OKNO_MINUT * 60 * 1000);

  /* Počítají se JEN neúspěšné pokusy — jinak by aktivní správce, který se
     za den přihlásí šestkrát, sám sebe zamkl. */
  const [{ pocet }] = await db
    .select({ pocet: raw<number>`count(*)::int` })
    .from(loginPokusy)
    .where(
      and(
        eq(loginPokusy.uspech, false),
        gt(loginPokusy.kdy, od),
        /* Limit platí na účet i na IP zvlášť: útočník ze jedné IP nesmí
           zkoušet víc účtů a ani jeden účet nesmí být bombardován z víc IP. */
        ip
          ? raw`(${loginPokusy.email} = ${email} OR ${loginPokusy.ip} = ${ip})`
          : eq(loginPokusy.email, email)
      )
    );

  return pocet < LIMIT_POKUSU;
}

export async function zaznamenejPokus(email: string, uspech: boolean, ip?: string) {
  await db.insert(loginPokusy).values({ email, uspech, ip: ip?.slice(0, 64) });
}

/* ---------- pomůcka ---------- */

/** Srovnání dvou tokenů v konstantním čase. */
export function stejneTokeny(a: string, b: string) {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

export const SESSION_COOKIE = COOKIE;
