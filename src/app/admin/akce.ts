'use server';

import { eq } from 'drizzle-orm';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { hash, verify } from '@node-rs/argon2';
import { z } from 'zod';

import { db } from '@/db';
import { users } from '@/db/schema';
import { ARGON_NASTAVENI } from '@/lib/auth-hash';
import { verifySession } from '@/lib/dal';
import {
  smiZkusitPrihlaseni,
  uklidProsleSessions,
  vytvorSession,
  zaznamenejPokus,
  zrusSession,
} from '@/lib/session';

/* ============================================================
   Server akce adminu.

   Dokumentace Next 16 na to upozorňuje dvakrát: Server Actions jdou zavolat
   přímým POSTem, ne jen přes formulář na stránce. Přihlášení se proto ověřuje
   uvnitř každé akce, ne jen v rodičovské stránce.
   ============================================================ */

export type StavFormulare = { chyba?: string };

/* Hláška je schválně stejná pro neexistující účet i špatné heslo — jinak by
   šlo přes formulář zjistit, které e-maily v systému jsou. */
const SPATNE_UDAJE = 'Nesprávný e-mail nebo heslo.';

const prihlaseniSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  heslo: z.string().min(1),
});

/* Hash, který nikomu nepatří — slouží k porovnání u neexistujícího účtu, aby
   odpověď trvala stejně dlouho jako u existujícího. Počítá se jednou za běh
   procesu; hashovat při každém marném pokusu by stálo 19 MiB paměti navíc. */
let slepyHashCache: Promise<string> | null = null;
const slepyHash = () => (slepyHashCache ??= hash('zadny takovy ucet', ARGON_NASTAVENI));

/** Klientská IP zpoza reverzní proxy. Bez ní rate limit počítá jen podle účtu. */
async function klientskaIp() {
  const h = await headers();
  /* První položka x-forwarded-for je klient, zbytek jsou proxy po cestě. */
  return h.get('x-forwarded-for')?.split(',')[0]?.trim() || h.get('x-real-ip') || undefined;
}

/** Cíl po přihlášení. Bere se jen cesta v adminu — s celou URL by šlo
    podstrčit přesměrování na cizí web. */
function bezpecnyCil(dal: unknown) {
  return typeof dal === 'string' && /^\/admin(\/|$)/.test(dal) && !dal.startsWith('/admin//')
    ? dal
    : '/admin';
}

export async function prihlas(_stav: StavFormulare, formData: FormData): Promise<StavFormulare> {
  const zadani = prihlaseniSchema.safeParse({
    email: formData.get('email'),
    heslo: formData.get('heslo'),
  });

  if (!zadani.success) return { chyba: SPATNE_UDAJE };
  const { email, heslo } = zadani.data;

  const ip = await klientskaIp();

  if (!(await smiZkusitPrihlaseni(email, ip))) {
    return { chyba: 'Příliš mnoho pokusů. Zkuste to prosím za 15 minut znovu.' };
  }

  const [uzivatel] = await db
    .select({ id: users.id, hash: users.hash, mustChangePassword: users.mustChangePassword })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  /* Heslo se ověřuje i u neexistujícího účtu — proti hashi, který nikomu
     nepatří. Bez toho by odpověď přišla znatelně rychleji a šlo by z časů
     vyčíst, které e-maily v systému jsou. */
  const spravne = uzivatel
    ? await verify(uzivatel.hash, heslo)
    : await verify(await slepyHash(), heslo).catch(() => false);

  if (!uzivatel || !spravne) {
    await zaznamenejPokus(email, false, ip);
    return { chyba: SPATNE_UDAJE };
  }

  await zaznamenejPokus(email, true, ip);
  await uklidProsleSessions();

  const h = await headers();
  await vytvorSession(uzivatel.id, ip, h.get('user-agent') ?? undefined);

  /* redirect vyhazuje řízenou výjimku, takže musí ven z try/catch i z větví,
     kde se ještě něco dopisuje do databáze. */
  redirect(uzivatel.mustChangePassword ? '/admin/zmena-hesla' : bezpecnyCil(formData.get('dal')));
}

export async function odhlas() {
  await zrusSession();
  redirect('/admin/login');
}

/* Minimum, na kterém se dá trvat, aniž by si správce heslo lepil na monitor.
   NIST doporučuje délku, ne vynucené znakové třídy — proto jen délka. */
const MIN_DELKA_HESLA = 12;

const zmenaHeslaSchema = z
  .object({
    stare: z.string().min(1, 'Zadejte prosím stávající heslo.'),
    nove: z.string().min(MIN_DELKA_HESLA, `Nové heslo musí mít aspoň ${MIN_DELKA_HESLA} znaků.`),
    znovu: z.string(),
  })
  .refine((d) => d.nove === d.znovu, { message: 'Hesla se neshodují.' })
  .refine((d) => d.nove !== d.stare, { message: 'Nové heslo musí být jiné než to stávající.' });

export async function zmenHeslo(
  _stav: StavFormulare,
  formData: FormData
): Promise<StavFormulare> {
  const uzivatel = await verifySession();
  if (!uzivatel) redirect('/admin/login');

  const zadani = zmenaHeslaSchema.safeParse({
    stare: formData.get('stare'),
    nove: formData.get('nove'),
    znovu: formData.get('znovu'),
  });

  if (!zadani.success) {
    return { chyba: zadani.error.issues[0]?.message ?? 'Zkontrolujte prosím zadané údaje.' };
  }

  const [radek] = await db
    .select({ hash: users.hash })
    .from(users)
    .where(eq(users.id, uzivatel.id))
    .limit(1);

  if (!radek || !(await verify(radek.hash, zadani.data.stare))) {
    return { chyba: 'Stávající heslo nesouhlasí.' };
  }

  await db
    .update(users)
    .set({
      hash: await hash(zadani.data.nove, ARGON_NASTAVENI),
      mustChangePassword: false,
    })
    .where(eq(users.id, uzivatel.id));

  redirect('/admin');
}
