import { asc, eq } from 'drizzle-orm';
import { notFound } from 'next/navigation';

import { db } from '@/db';
import { blokMedia, bloky, media, realizace, sluzby, znacky } from '@/db/schema';
import { vyzadujPrihlaseni } from '@/lib/dal';
import { cestaFotky } from '@/lib/galerie';
import { SLUZBY } from '@/lib/sluzby';
import EditorBloku, { type BlokProEditor } from './EditorBloku';
import FormularRealizace, { type HodnotyRealizace } from './FormularRealizace';
import SmazatRealizaci from './SmazatRealizaci';
import { odeberNahled } from '../akce';

/** Bloky obsahu i s fotkami. Join rozmnoží blok na řádek za každou fotku,
 *  tak se skládají zpátky — stejně jako ve veřejné vrstvě galerie. */
async function nactiBloky(realizaceId: number): Promise<BlokProEditor[]> {
  const radky = await db
    .select({
      id: bloky.id,
      typ: bloky.typ,
      h: bloky.h,
      t: bloky.t,
      popisek: bloky.popisek,
      mediaId: media.id,
      cesta: media.cesta,
      alt: media.altText,
      role: blokMedia.role,
    })
    .from(bloky)
    .leftJoin(blokMedia, eq(blokMedia.blokId, bloky.id))
    .leftJoin(media, eq(media.id, blokMedia.mediaId))
    .where(eq(bloky.realizaceId, realizaceId))
    .orderBy(asc(bloky.poradi), asc(blokMedia.poradi));

  const podleId = new Map<number, BlokProEditor>();

  for (const r of radky) {
    let blok = podleId.get(r.id);
    if (!blok) {
      blok = { id: r.id, typ: r.typ, h: r.h, t: r.t, popisek: r.popisek, fotky: [] };
      podleId.set(r.id, blok);
    }
    if (r.mediaId && r.cesta) {
      blok.fotky.push({ mediaId: r.mediaId, cesta: r.cesta, alt: r.alt ?? '', role: r.role });
    }
  }

  return [...podleId.values()];
}

export const metadata = { title: 'Realizace' };

export const dynamic = 'force-dynamic';

const PRAZDNA: HodnotyRealizace = {
  id: null,
  slug: '',
  titulek: '',
  sluzba: '',
  znacka: '',
  model: '',
  rok: '',
  datum: '',
  popis: '',
  featured: false,
  publikovano: true,
  demo: false,
};

export default async function UpravaRealizace({ params }: { params: Promise<{ id: string }> }) {
  await vyzadujPrihlaseni();
  const { id } = await params;

  /* Nabídka služeb se bere z registru v kódu, ne z tabulky — `src/lib/sluzby.ts`
     zůstává jediným zdrojem pravdy o tom, co firma nabízí (CLAUDE.md §0). */
  const nabidkaSluzeb = SLUZBY.map((s) => ({ slug: s.slug, nazev: s.h }));
  const nabidkaZnacek = (
    await db.select({ nazev: znacky.nazev }).from(znacky).orderBy(asc(znacky.nazev))
  ).map((z) => z.nazev);

  if (id === 'nova') {
    return (
      <>
        <h1 className="mga__h1">Nová realizace</h1>
        <p className="mga__lead">
          Stačí název a služba. Fotky i popis se dají doplnit kdykoliv později.
        </p>
        <FormularRealizace
          hodnoty={PRAZDNA}
          sluzby={nabidkaSluzeb}
          znacky={nabidkaZnacek}
        />
        {/* Bloky potřebují id realizace, takže je nemá smysl nabízet dřív,
            než záznam vznikne. */}
        <p className="mga-obsah__prazdno">
          Text a fotky do těla realizace se dají přidat hned po uložení.
        </p>
      </>
    );
  }

  const cislo = Number(id);
  if (!Number.isInteger(cislo)) notFound();

  const [r] = await db
    .select({
      id: realizace.id,
      slug: realizace.slug,
      titulek: realizace.titulek,
      /* formulář pracuje se slugy služeb, v realizaci je cizí klíč */
      sluzbaSlug: sluzby.slug,
      znacka: znacky.nazev,
      model: realizace.model,
      rok: realizace.rokVyroby,
      datum: realizace.datumRealizace,
      popis: realizace.popis,
      featured: realizace.featured,
      publikovano: realizace.publikovano,
      demo: realizace.demo,
      nahled: media.cesta,
      nahledAlt: media.altText,
    })
    .from(realizace)
    .innerJoin(sluzby, eq(sluzby.id, realizace.sluzbaId))
    .leftJoin(znacky, eq(znacky.id, realizace.znackaId))
    .leftJoin(media, eq(media.id, realizace.nahledMediaId))
    .where(eq(realizace.id, cislo))
    .limit(1);

  if (!r) notFound();

  const hodnoty: HodnotyRealizace = {
    id: r.id,
    slug: r.slug,
    titulek: r.titulek,
    sluzba: r.sluzbaSlug,
    znacka: r.znacka ?? '',
    model: r.model ?? '',
    rok: r.rok ? String(r.rok) : '',
    datum: r.datum ?? '',
    popis: r.popis ?? '',
    featured: r.featured,
    publikovano: r.publikovano,
    demo: r.demo,
  };

  return (
    <>
      <div className="mga__hlava">
        <div>
          <h1 className="mga__h1">{r.titulek}</h1>
          <p className="mga__lead">
            <a href={`/galerie/${r.slug}`} target="_blank" rel="noopener">
              Zobrazit na webu ↗
            </a>
          </p>
        </div>
      </div>

      {r.nahled && (
        <div className="mga-nahled">
          {/* eslint-disable-next-line @next/next/no-img-element --
              soubor z /public, optimalizace by tu nic neušetřila */}
          <img src={cestaFotky(r.nahled)} alt={r.nahledAlt ?? ''} />
          <div>
            <span className="mga-nahled__popis">{r.nahledAlt}</span>
            <form action={odeberNahled}>
              <input type="hidden" name="id" value={r.id} />
              <button className="mga-smazat" type="submit">
                Odebrat hlavní fotku
              </button>
            </form>
          </div>
        </div>
      )}

      <FormularRealizace hodnoty={hodnoty} sluzby={nabidkaSluzeb} znacky={nabidkaZnacek} />

      <EditorBloku realizaceId={r.id} bloky={await nactiBloky(r.id)} />

      <div className="mga-nebezpeci">
        <SmazatRealizaci id={r.id} titulek={r.titulek} />
      </div>
    </>
  );
}
