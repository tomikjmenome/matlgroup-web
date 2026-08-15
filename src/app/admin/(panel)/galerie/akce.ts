'use server';

import { and, eq, ne } from 'drizzle-orm';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { db } from '@/db';
import { realizace, sluzby, znacky } from '@/db/schema';
import { vyzadujPrihlaseni } from '@/lib/dal';
import { nahrajFotku } from '@/lib/storage';

export type StavFormulare = { chyba?: string };

/* ============================================================
   Správa realizací v galerii.

   Přihlášení se ověřuje v každé akci zvlášť, ne jen ve stránce — server akce
   jdou zavolat i přímým POSTem mimo formulář (dokumentace Next 16,
   Data Security).
   ============================================================ */

/** Slug z názvu. Diakritika se rozloží a odstraní, ať v adrese nejsou háčky. */
function naSlug(text: string) {
  return text
    .normalize('NFD')
    /* Regulární výraz se skládá z řetězce schválně: kombinovací znaménka
       zapsaná přímo jsou v souboru neviditelná a rozsah pak vypadá prázdně. */
    .replace(new RegExp('[\\u0300-\\u036f]', 'g'), '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 160);
}

const prazdneNaNull = (v: unknown) => {
  const s = typeof v === 'string' ? v.trim() : v;
  return s === '' || s === undefined ? null : s;
};

const schema = z.object({
  titulek: z.string().trim().min(2, 'Doplňte prosím název realizace.').max(240),
  slug: z.string().trim().max(160).optional(),
  sluzba: z.string().trim().min(1, 'Vyberte prosím službu.'),
  znacka: z.preprocess(prazdneNaNull, z.string().trim().max(80).nullable()),
  model: z.preprocess(prazdneNaNull, z.string().trim().max(120).nullable()),
  rok: z.preprocess(
    (v) => (v === '' || v == null ? null : Number(v)),
    z.number().int().min(1900).max(2100).nullable()
  ),
  datum: z.preprocess(
    prazdneNaNull,
    z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'Datum musí být ve tvaru RRRR-MM-DD.')
      .nullable()
  ),
  popis: z.preprocess(prazdneNaNull, z.string().trim().nullable()),
});

/** Značka se zadává volným textem — tady se dohledá nebo založí. */
async function idZnacky(nazev: string | null) {
  if (!nazev) return null;

  const [existujici] = await db
    .select({ id: znacky.id })
    .from(znacky)
    .where(eq(znacky.nazev, nazev))
    .limit(1);
  if (existujici) return existujici.id;

  const [nova] = await db.insert(znacky).values({ nazev }).returning({ id: znacky.id });
  return nova.id;
}

export async function ulozRealizaci(
  _stav: StavFormulare,
  formData: FormData
): Promise<StavFormulare> {
  await vyzadujPrihlaseni();

  const idRaw = formData.get('id');
  const id = idRaw ? Number(idRaw) : null;

  const zadani = schema.safeParse({
    titulek: formData.get('titulek'),
    slug: formData.get('slug'),
    sluzba: formData.get('sluzba'),
    znacka: formData.get('znacka'),
    model: formData.get('model'),
    rok: formData.get('rok'),
    datum: formData.get('datum'),
    popis: formData.get('popis'),
  });

  if (!zadani.success) {
    return { chyba: zadani.error.issues[0]?.message ?? 'Zkontrolujte prosím zadané údaje.' };
  }
  const d = zadani.data;

  const [sluzba] = await db
    .select({ id: sluzby.id })
    .from(sluzby)
    .where(eq(sluzby.slug, d.sluzba))
    .limit(1);
  if (!sluzba) return { chyba: 'Taková služba neexistuje.' };

  const slug = naSlug(d.slug || d.titulek);
  if (!slug) return { chyba: 'Z názvu nejde složit adresa. Doplňte prosím adresu ručně.' };

  /* Slug je v adrese realizace, takže se nesmí opakovat. Kontroluje se i proti
     ostatním záznamům při úpravě — proto `ne(id)`. */
  const [kolize] = await db
    .select({ id: realizace.id })
    .from(realizace)
    .where(id ? and(eq(realizace.slug, slug), ne(realizace.id, id)) : eq(realizace.slug, slug))
    .limit(1);
  if (kolize) {
    return { chyba: `Adresu „${slug}" už má jiná realizace. Zvolte prosím jinou.` };
  }

  /* Fotka je nepovinná — realizace může vzniknout dřív, než klient nafotí. */
  let nahledMediaId: number | null | undefined;
  const fotka = formData.get('fotka');
  if (fotka instanceof File && fotka.size > 0) {
    const vysledek = await nahrajFotku(fotka, String(formData.get('fotkaAlt') ?? ''));
    if (!vysledek.ok) return { chyba: vysledek.chyba };
    nahledMediaId = vysledek.mediaId;
  }

  const hodnoty = {
    slug,
    titulek: d.titulek,
    sluzbaId: sluzba.id,
    znackaId: await idZnacky(d.znacka),
    model: d.model,
    rokVyroby: d.rok,
    datumRealizace: d.datum,
    popis: d.popis,
    featured: formData.get('featured') === 'on',
    publikovano: formData.get('publikovano') === 'on',
    demo: formData.get('demo') === 'on',
    updatedAt: new Date(),
    /* Když se nová fotka nenahrála, `nahledMediaId` se vynechá a stávající
       náhled zůstane — jinak by každé uložení popisku fotku shodilo. */
    ...(nahledMediaId === undefined ? {} : { nahledMediaId }),
  };

  if (id) {
    await db.update(realizace).set(hodnoty).where(eq(realizace.id, id));
  } else {
    await db.insert(realizace).values(hodnoty);
  }

  /* Veřejná galerie je force-dynamic, takže tohle je pojistka pro případ,
     že se někdy zapne cache — a zároveň sroluje výpis v adminu. */
  revalidatePath('/galerie');
  revalidatePath('/admin/galerie');

  redirect('/admin/galerie');
}

export async function smazRealizaci(formData: FormData) {
  await vyzadujPrihlaseni();

  const id = Number(formData.get('id'));
  if (!Number.isInteger(id)) return;

  /* Bloky i vazby na média odejdou přes ON DELETE CASCADE. Samotné soubory
     v public/uploads se nemažou schválně — smazaná realizace se dá vrátit ze
     zálohy databáze a bez souborů by z ní zbyly slepé odkazy. */
  await db.delete(realizace).where(eq(realizace.id, id));

  revalidatePath('/galerie');
  revalidatePath('/admin/galerie');
  redirect('/admin/galerie');
}

/** Odebere náhled, aniž by se mazala celá realizace. */
export async function odeberNahled(formData: FormData) {
  await vyzadujPrihlaseni();

  const id = Number(formData.get('id'));
  if (!Number.isInteger(id)) return;

  /* Osiřelé médium zůstává v registru — může být použité i v bloku obsahu
     a mazat ho naslepo by odstranilo fotku z jiného místa. */
  await db.update(realizace).set({ nahledMediaId: null }).where(eq(realizace.id, id));

  revalidatePath('/galerie');
  revalidatePath(`/admin/galerie/${id}`);
}
