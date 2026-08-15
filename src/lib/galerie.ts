import 'server-only';

import { cache } from 'react';
import { asc, eq, inArray, sql as raw } from 'drizzle-orm';

import { db } from '@/db';
import { blokMedia, bloky, media, realizace, sluzby, znacky } from '@/db/schema';

/* ============================================================
   Galerie — datová vrstva. Čte z databáze.

   Tvar dat se proti souborové verzi NEZMĚNIL: `Realizace` má pořád
   `nahled` a `obsah[]` a adresa zůstává /galerie/<slug>. Změnilo se jen to,
   že se místo konstant volají funkce — dotaz do databáze je asynchronní.

   `cache()` z Reactu drží výsledek v rámci jednoho renderu, takže stránka,
   která se na galerii zeptá víckrát (metadata + tělo), vyvolá jeden dotaz.
   ============================================================ */

export const SLUZBY_NAZVY: Record<string, string> = {
  antikoroze: 'Antikorozní ochrana',
  'nakup-a-prodej': 'Nákup a prodej',
  'cisteni-a-detailing': 'Čištění a detailing',
  'folie-a-polepy': 'Fólie a polepy',
  'preprava-vozidel': 'Přeprava vozidel',
  pneuservis: 'Pneuservis',
};

export type Foto = { src: string; alt: string };

export type Blok =
  | { typ: 'text'; h?: string; t: string }
  | { typ: 'foto'; src: string; alt: string; popisek?: string }
  | { typ: 'fotky'; popisek?: string; polozky: Foto[] }
  | { typ: 'ba'; popisek?: string; before: Foto; after: Foto };

export type Realizace = {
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
  nahled: Foto | null;
  obsah: Blok[];
};

/* ---------- čtení ---------- */

/** Všechny publikované realizace, nejnovější první; bez data na konec.
 *
 *  Pořadí je schválně podle data, ne podle sloupce `poradi` — ten čeká na
 *  ruční řazení v adminu a seed do něj zatím dává jen pořadí ze souboru.
 *  Až se řazení v adminu udělá, `poradi` se posune před datum. */
export const nactiRealizace = cache(async (): Promise<Realizace[]> => {
  const radky = await db
    .select({
      id: realizace.id,
      slug: realizace.slug,
      titulek: realizace.titulek,
      sluzba: sluzby.slug,
      znacka: znacky.nazev,
      model: realizace.model,
      rok: realizace.rokVyroby,
      datum: realizace.datumRealizace,
      featured: realizace.featured,
      demo: realizace.demo,
      popis: realizace.popis,
      nahledCesta: media.cesta,
      nahledAlt: media.altText,
    })
    .from(realizace)
    .innerJoin(sluzby, eq(sluzby.id, realizace.sluzbaId))
    .leftJoin(znacky, eq(znacky.id, realizace.znackaId))
    .leftJoin(media, eq(media.id, realizace.nahledMediaId))
    .where(eq(realizace.publikovano, true))
    .orderBy(
      /* NULLS LAST musí být v SQL: v Postgresu jde DESC defaultně
         NULLS FIRST, takže realizace bez data by vyplavaly nahoru. */
      raw`${realizace.datumRealizace} DESC NULLS LAST`,
      asc(realizace.poradi),
      asc(realizace.id)
    );

  const obsahy = await nactiBloky(radky.map((r) => r.id));

  return radky.map((r) => ({
    slug: r.slug,
    titulek: r.titulek,
    sluzba: r.sluzba,
    znacka: r.znacka,
    model: r.model,
    rok: r.rok,
    datum: r.datum,
    featured: r.featured,
    demo: r.demo,
    popis: r.popis,
    nahled: r.nahledCesta ? { src: r.nahledCesta, alt: r.nahledAlt ?? '' } : null,
    obsah: obsahy.get(r.id) ?? [],
  }));
});

/** Bloky obsahu pro zadané realizace, poskládané do `Blok[]` podle typu.
 *
 *  Jeden dotaz pro všechny realizace najednou — dotaz na blok po realizaci
 *  by u galerie znamenal N+1. */
async function nactiBloky(realizaceIds: number[]): Promise<Map<number, Blok[]>> {
  const vysledek = new Map<number, Blok[]>();
  if (realizaceIds.length === 0) return vysledek;

  const radky = await db
    .select({
      realizaceId: bloky.realizaceId,
      blokId: bloky.id,
      typ: bloky.typ,
      h: bloky.h,
      t: bloky.t,
      popisek: bloky.popisek,
      role: blokMedia.role,
      cesta: media.cesta,
      alt: media.altText,
    })
    .from(bloky)
    .leftJoin(blokMedia, eq(blokMedia.blokId, bloky.id))
    .leftJoin(media, eq(media.id, blokMedia.mediaId))
    .where(inArray(bloky.realizaceId, realizaceIds))
    .orderBy(asc(bloky.realizaceId), asc(bloky.poradi), asc(blokMedia.poradi));

  /* Join rozmnožil bloky na řádek za každou fotku — tady se skládají zpět.
     Pořadí z ORDER BY se drží, takže stačí procházet postupně. */
  const rozpracovane = new Map<number, { realizaceId: number; blok: Blok }>();

  for (const r of radky) {
    const foto: Foto | null = r.cesta ? { src: r.cesta, alt: r.alt ?? '' } : null;
    const hotovy = rozpracovane.get(r.blokId);

    if (hotovy) {
      /* další fotka k už založenému bloku */
      if (foto && hotovy.blok.typ === 'fotky') hotovy.blok.polozky.push(foto);
      else if (foto && hotovy.blok.typ === 'ba') {
        if (r.role === 'before') hotovy.blok.before = foto;
        else hotovy.blok.after = foto;
      }
      continue;
    }

    let blok: Blok;
    switch (r.typ) {
      case 'text':
        blok = { typ: 'text', h: r.h ?? undefined, t: r.t ?? '' };
        break;
      case 'foto':
        blok = {
          typ: 'foto',
          src: foto?.src ?? '',
          alt: foto?.alt ?? '',
          popisek: r.popisek ?? undefined,
        };
        break;
      case 'fotky':
        blok = { typ: 'fotky', popisek: r.popisek ?? undefined, polozky: foto ? [foto] : [] };
        break;
      case 'ba':
        blok = {
          typ: 'ba',
          popisek: r.popisek ?? undefined,
          before: r.role === 'before' && foto ? foto : { src: '', alt: '' },
          after: r.role === 'after' && foto ? foto : { src: '', alt: '' },
        };
        break;
    }

    rozpracovane.set(r.blokId, { realizaceId: r.realizaceId, blok });
    const seznam = vysledek.get(r.realizaceId) ?? [];
    seznam.push(blok);
    vysledek.set(r.realizaceId, seznam);
  }

  return vysledek;
}

export const najdiRealizaci = cache(async (slug: string): Promise<Realizace | undefined> => {
  /* Přes seznam schválně: `cache()` ho v rámci jednoho renderu vytáhne
     jednou a detail pak nesahá do databáze podruhé kvůli sousedům
     a rejstříku. Až jich budou stovky, tady se to zúží na dotaz podle slugu. */
  return (await nactiRealizace()).find((r) => r.slug === slug);
});

/* ---------- odvozené hodnoty (čistá logika, beze změny) ---------- */

export const rokPridani = (r: Realizace) => (r.datum ? String(r.datum).slice(0, 4) : '');

/** Cesta k souboru v public/ — v datech je uložená bez úvodního lomítka. */
export const cestaFotky = (src: string) => (src.startsWith('/') ? src : `/${src}`);

/** Všechny fotky realizace včetně náhledu — pro štítek „N fotek" na dlaždici. */
export function fotky(r: Realizace): Foto[] {
  const out: Foto[] = r.nahled ? [r.nahled] : [];
  for (const b of r.obsah ?? []) {
    if (b.typ === 'foto') out.push({ src: b.src, alt: b.alt });
    else if (b.typ === 'fotky') out.push(...b.polozky);
    else if (b.typ === 'ba') out.push(b.before, b.after);
  }
  return out;
}

/** Text pro hledání — malými písmeny, ať se nemusí porovnávat za běhu. */
export const textProHledani = (r: Realizace) =>
  [r.titulek, r.znacka, r.model, r.rok, r.popis, SLUZBY_NAZVY[r.sluzba]]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

/** Nabídky filtrů — vždy jen hodnoty, které v datech opravdu jsou. */
export async function nabidkyFiltru() {
  const vsechny = await nactiRealizace();
  const uniq = <T,>(a: T[]) => [...new Set(a.filter(Boolean))];
  return {
    sluzby: uniq(vsechny.map((r) => r.sluzba)),
    znacky: uniq(vsechny.map((r) => r.znacka)).sort((a, b) =>
      String(a).localeCompare(String(b), 'cs')
    ) as string[],
    roky: uniq(vsechny.map(rokPridani)).sort((a, b) => b.localeCompare(a)),
  };
}

/** Sousedé pro navigaci na detailu (pořadí = pořadí v mřížce). */
export async function sousedi(slug: string) {
  const vsechny = await nactiRealizace();
  const i = vsechny.findIndex((r) => r.slug === slug);
  return { predchozi: vsechny[i - 1] ?? null, dalsi: vsechny[i + 1] ?? null };
}

/* Zkrácený rejstřík pro procházení „předchozí / další" na detailu.
   Detail dostane filtr v adrese (?sluzba=…&q=…) a musí umět spočítat, kdo je
   soused UVNITŘ filtru — jinak návštěvník vyfiltruje antikorozi, otevře jednu
   realizaci, klikne na „Další" a vypadne mimo výběr.

   Vozí se jen to, co filtr potřebuje, ne celé realizace. U stovek záznamů
   tohle nahradí serverový dotaz — rejstřík by se na každý detail posílat
   neměl. */
export type RejstrikPolozka = {
  slug: string;
  titulek: string;
  sluzba: string;
  znacka: string;
  pridano: string;
  hledat: string;
};

export async function rejstrik(): Promise<RejstrikPolozka[]> {
  return (await nactiRealizace()).map((r) => ({
    slug: r.slug,
    titulek: r.titulek,
    sluzba: r.sluzba,
    znacka: r.znacka ?? '',
    pridano: rokPridani(r),
    hledat: textProHledani(r),
  }));
}
