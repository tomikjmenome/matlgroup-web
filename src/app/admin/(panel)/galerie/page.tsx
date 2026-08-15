import { asc, eq, sql as raw } from 'drizzle-orm';

import { db } from '@/db';
import { media, realizace, sluzby, znacky } from '@/db/schema';
import { vyzadujPrihlaseni } from '@/lib/dal';
import { cestaFotky } from '@/lib/galerie';

export const metadata = { title: 'Galerie' };

/* Admin sahá do databáze, takže se stránka nesmí předgenerovat —
   viz CLAUDE.md §0.05. */
export const dynamic = 'force-dynamic';

export default async function SpravaGalerie() {
  await vyzadujPrihlaseni();

  /* Pořadí schválně stejné jako na webu, ať správce vidí to co návštěvník.
     Nepublikované jsou ale vidět taky — od toho admin je. */
  const seznam = await db
    .select({
      id: realizace.id,
      slug: realizace.slug,
      titulek: realizace.titulek,
      sluzba: sluzby.nazev,
      znacka: znacky.nazev,
      datum: realizace.datumRealizace,
      publikovano: realizace.publikovano,
      demo: realizace.demo,
      nahled: media.cesta,
      nahledAlt: media.altText,
    })
    .from(realizace)
    .innerJoin(sluzby, eq(sluzby.id, realizace.sluzbaId))
    .leftJoin(znacky, eq(znacky.id, realizace.znackaId))
    .leftJoin(media, eq(media.id, realizace.nahledMediaId))
    .orderBy(raw`${realizace.datumRealizace} DESC NULLS LAST`, asc(realizace.id));

  return (
    <>
      <div className="mga__hlava">
        <div>
          <h1 className="mga__h1">Galerie</h1>
          <p className="mga__lead">
            {seznam.length === 0
              ? 'Zatím tu není žádná realizace.'
              : `${seznam.length} realizací. Kliknutím na řádek se otevře úprava.`}
          </p>
        </div>
        <a className="mg-btn mg-btn--red mg-btn--md" href="/admin/galerie/nova">
          <span>Přidat realizaci</span>
        </a>
      </div>

      {seznam.length === 0 ? (
        <div className="mga__karta">
          <p>
            Přidejte první realizaci — stačí název a služba, fotky se dají doplnit
            později.
          </p>
        </div>
      ) : (
        <div className="mga-tab">
          <table>
            <thead>
              <tr>
                <th scope="col">Náhled</th>
                <th scope="col">Název</th>
                <th scope="col">Služba</th>
                <th scope="col">Vůz</th>
                <th scope="col">Datum</th>
                <th scope="col">Stav</th>
              </tr>
            </thead>
            <tbody>
              {seznam.map((r) => (
                <tr key={r.id}>
                  <td className="mga-tab__foto">
                    {r.nahled ? (
                      /* eslint-disable-next-line @next/next/no-img-element --
                         miniatura z /public, optimalizace by tu nic neušetřila */
                      <img src={cestaFotky(r.nahled)} alt={r.nahledAlt ?? ''} />
                    ) : (
                      <span className="mga-tab__bezfoto" aria-hidden="true">
                        —
                      </span>
                    )}
                  </td>
                  <td>
                    <a className="mga-tab__odkaz" href={`/admin/galerie/${r.id}`}>
                      {r.titulek}
                    </a>
                    <span className="mga-tab__slug">/galerie/{r.slug}</span>
                  </td>
                  <td>{r.sluzba}</td>
                  <td>{r.znacka ?? '—'}</td>
                  <td>{r.datum ? new Date(r.datum).toLocaleDateString('cs-CZ') : '—'}</td>
                  <td>
                    {!r.publikovano && <span className="mga-znak mga-znak--skryto">Skryto</span>}
                    {r.demo && <span className="mga-znak">Ukázka</span>}
                    {r.publikovano && !r.demo && (
                      <span className="mga-znak mga-znak--ok">Zveřejněno</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
