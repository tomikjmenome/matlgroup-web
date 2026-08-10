import data from '@/data/galerie.json';

/* ============================================================
   Galerie — datová vrstva. Přeneseno z tools/gallery.js.

   Zdroj pravdy je src/data/galerie.json. Blokový obsah realizace
   (nahled + obsah[]) zůstává beze změny, protože je navržený tak, aby
   po přechodu na databázi stačilo vyměnit tenhle modul — tvar dat
   i adresa /galerie/<slug> se nemění.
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

/* nejnovější první; bez data na konec */
export const REALIZACE: Realizace[] = (data.realizace as unknown as Realizace[])
  .slice()
  .sort((a, b) => (b.datum ?? '').localeCompare(a.datum ?? ''));

export const najdiRealizaci = (slug: string) => REALIZACE.find((r) => r.slug === slug);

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
export function nabidkyFiltru() {
  const uniq = <T,>(a: T[]) => [...new Set(a.filter(Boolean))];
  return {
    sluzby: uniq(REALIZACE.map((r) => r.sluzba)),
    znacky: uniq(REALIZACE.map((r) => r.znacka)).sort((a, b) =>
      String(a).localeCompare(String(b), 'cs')
    ) as string[],
    roky: uniq(REALIZACE.map(rokPridani)).sort((a, b) => b.localeCompare(a)),
  };
}

/** Sousedé pro navigaci na detailu (pořadí = pořadí v mřížce). */
export function sousedi(slug: string) {
  const i = REALIZACE.findIndex((r) => r.slug === slug);
  return { predchozi: REALIZACE[i - 1] ?? null, dalsi: REALIZACE[i + 1] ?? null };
}

/* Zkrácený rejstřík pro procházení „předchozí / další" na detailu.
   Detail dostane filtr v adrese (?sluzba=…&q=…) a musí umět spočítat, kdo je
   soused UVNITŘ filtru — jinak návštěvník vyfiltruje antikorozi, otevře jednu
   realizaci, klikne na „Další" a vypadne mimo výběr.

   Vozí se jen to, co filtr potřebuje, ne celé realizace. Až galerie přejde do
   databáze, tohle nahradí serverový dotaz — u stovek záznamů by se rejstřík
   posílat na každý detail neměl. */
export type RejstrikPolozka = {
  slug: string;
  titulek: string;
  sluzba: string;
  znacka: string;
  pridano: string;
  hledat: string;
};

export const REJSTRIK: RejstrikPolozka[] = REALIZACE.map((r) => ({
  slug: r.slug,
  titulek: r.titulek,
  sluzba: r.sluzba,
  znacka: r.znacka ?? '',
  pridano: rokPridani(r),
  hledat: textProHledani(r),
}));
