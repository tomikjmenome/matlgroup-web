import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Stranka from '@/components/Stranka';
import SousediRealizace from '@/components/SousediRealizace';
import { sluzbaUrl, najdiSluzbu } from '@/lib/sluzby';
import {
  SLUZBY_NAZVY,
  najdiRealizaci,
  sousedi,
  rejstrik,
  cestaFotky,
  type Blok,
  type Realizace,
} from '@/lib/galerie';

/* Detail realizace — přeneseno z tools/gallery.js → detailPage().

   Tělo stránky je pole bloků, které se vykreslí v pořadí ze zdroje, takže
   text a fotky můžou být prostřídané. Skládá se výhradně z komponent, které
   už v site.css jsou (mg-prose, mg-ba, img-slot) — nový blok nesmí zavádět
   vlastní vzhled (CLAUDE.md §1). */

/* Stejně jako výpis galerie se detail nepředgenerovává — viz komentář
   v src/app/galerie/page.tsx. `generateStaticParams` tu proto není:
   při force-dynamic by se stejně nepoužilo a jen by mátlo. */
export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const r = await najdiRealizaci(slug);
  if (!r) return {};

  const sluzbaNazev = SLUZBY_NAZVY[r.sluzba] ?? r.sluzba;
  const popis =
    r.popis ??
    `${sluzbaNazev} — realizace v dílně Matl Automotive Group v Rajhradicích u Brna.`;
  const obrazek = r.nahled ? cestaFotky(r.nahled.src) : '/assets/media/og-image.jpg';

  return {
    title: `${r.titulek} — galerie`,
    description: popis,
    alternates: { canonical: `/galerie/${r.slug}` },
    openGraph: {
      type: 'article',
      title: `${r.titulek} — Matl Automotive Group`,
      description: popis,
      images: [obrazek],
    },
    twitter: { card: 'summary_large_image', images: [obrazek] },
  };
}

/* ---------- vykreslení jednoho bloku obsahu ---------- */
function Popisek({ text }: { text?: string }) {
  if (!text) return null;
  return <p className="g-blok__popisek">{text}</p>;
}

function Fotka({ src, alt, trida = '' }: { src: string; alt: string; trida?: string }) {
  return (
    <div className={`img-slot ${trida}`}>
      <img
        className="img-load"
        data-src={cestaFotky(src)}
        alt={alt}
        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
      />
    </div>
  );
}

function BlokObsahu({ blok }: { blok: Blok }) {
  if (blok.typ === 'text') {
    /* prázdný řádek dělí odstavce — ať jde napsat delší vyprávění bez HTML */
    const odstavce = String(blok.t ?? '')
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);
    return (
      <div className="g-blok g-blok--text">
        {blok.h && <h2 className="g-blok__h">{blok.h}</h2>}
        <div className="mg-prose">
          {odstavce.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </div>
    );
  }

  if (blok.typ === 'foto') {
    return (
      <div className="g-blok">
        <Fotka src={blok.src} alt={blok.alt} trida="g-blok__foto" />
        <Popisek text={blok.popisek} />
      </div>
    );
  }

  if (blok.typ === 'fotky') {
    return (
      <div className="g-blok">
        <div className="g-detail__fotky">
          {blok.polozky.map((f, i) => (
            <Fotka key={i} src={f.src} alt={f.alt} />
          ))}
        </div>
        <Popisek text={blok.popisek} />
      </div>
    );
  }

  if (blok.typ === 'ba') {
    return (
      <div className="g-blok">
        <div className="mg-ba" data-ba="" style={{ ['--pos' as string]: '50%' }}>
          <div className="mg-ba__layer">
            <img src={cestaFotky(blok.before.src)} alt={blok.before.alt} />
          </div>
          <div className="mg-ba__layer mg-ba__after">
            <img src={cestaFotky(blok.after.src)} alt={blok.after.alt} />
          </div>
          <span className="mg-ba__tag mg-ba__tag--l">
            <span>PŘED</span>
          </span>
          <span className="mg-ba__tag mg-ba__tag--r">
            <span>PO</span>
          </span>
          <input
            className="mg-ba__range"
            type="range"
            min="0"
            max="100"
            defaultValue="50"
            aria-label="Posuvník porovnání před a po"
          />
          <div className="mg-ba__handle" />
        </div>
        <Popisek text={blok.popisek} />
      </div>
    );
  }

  return null;
}

function Fakta({ r }: { r: Realizace }) {
  const polozky: [string, string][] = [
    ['Služba', SLUZBY_NAZVY[r.sluzba] ?? r.sluzba],
    ['Značka', r.znacka ?? ''],
    ['Model', r.model ?? ''],
    ['Rok výroby', r.rok ? String(r.rok) : ''],
    ['Datum realizace', r.datum ? new Date(r.datum).toLocaleDateString('cs-CZ') : ''],
  ];
  return (
    <dl className="g-detail__fakta">
      {polozky
        .filter(([, v]) => v)
        .map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
    </dl>
  );
}

export default async function DetailRealizace({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const r = await najdiRealizaci(slug);
  if (!r) notFound();

  const sluzbaNazev = SLUZBY_NAZVY[r.sluzba] ?? r.sluzba;
  /* služba bez hotové podstránky vede na rozcestník, ať nevznikne mrtvý odkaz */
  const sluzbaHref = najdiSluzbu(r.sluzba) ? sluzbaUrl(r.sluzba) : '/#sluzby-g';
  const popis =
    r.popis ??
    `${sluzbaNazev} — realizace v dílně Matl Automotive Group v Rajhradicích u Brna.`;
  const { predchozi, dalsi } = await sousedi(r.slug);
  const polozkyRejstriku = await rejstrik();

  const nav = [
    { text: '← Zpět do galerie', href: '/galerie', nahoru: true },
    { text: 'Služby', href: '/#sluzby-g' },
    { text: 'O nás', href: '/#onas-g' },
    { text: 'Kontakt', href: '/#kontakt-g' },
  ];
  const navMobil = [
    { text: 'Galerie', href: '/galerie' },
    { text: 'Služby', href: '/#sluzby-m' },
    { text: 'O nás', href: '/#onas-m' },
    { text: 'Kontakt', href: '/#kontakt-m' },
  ];

  return (
    <Stranka odkazy={nav} odkazyMobil={navMobil}>
      <header className="mg-phero mg-phero--slim">
        <div className="mg-tex" />
        <div className="mg-phero__accent" />
        <div className="mg-phero__in mg-wrap">
          <nav className="mg-crumbs" aria-label="Drobečková navigace" style={{ marginBottom: 18 }}>
            <a href="/">Úvod</a>
            <span>›</span>
            <a href="/galerie">Galerie</a>
            <span>›</span>
            <span style={{ color: '#fff' }}>{r.titulek}</span>
          </nav>
          <span className="mg-phero__kicker">{sluzbaNazev.toUpperCase()}</span>
          <h1 className="mg-phero__h1">{r.titulek}</h1>
        </div>
      </header>

      <section className="mg-sec">
        <div className="mg-wrap" data-reveal="">
          {r.demo && (
            <div className="mg-notice">
              <div>
                <span className="mg-notice__h">Ukázkový záznam</span>
                <p className="mg-notice__t">
                  Tahle realizace je zatím jen ukázka, aby bylo vidět, jak bude galerie fungovat.
                  Skutečné zakázky a fotky sem doplníme.
                </p>
              </div>
            </div>
          )}

          {r.nahled ? (
            <div className="g-detail__hlavni img-slot">
              <img
                className="img-load"
                data-src={cestaFotky(r.nahled.src)}
                alt={r.nahled.alt}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
          ) : (
            <div className="mg-empty">
              <span className="mg-empty__tex" />
              <span className="mg-empty__h">Fotky připravujeme</span>
              <p className="mg-empty__t">K téhle realizaci zatím fotodokumentaci nemáme.</p>
            </div>
          )}

          <div className="g-detail__pod">
            <div className="g-detail__text">
              <h2 className="mg-sec__h2" style={{ fontSize: 36, marginBottom: 18 }}>
                O realizaci
              </h2>
              <div className="mg-prose">
                <p>{popis}</p>
              </div>
              <a className="mg-btn mg-btn--red mg-btn--md" href={sluzbaHref}>
                <span>Více o službě {sluzbaNazev}</span>
              </a>
            </div>
            <Fakta r={r} />
          </div>

          {r.obsah?.length > 0 && (
            <div className="g-detail__obsah">
              {r.obsah.map((b, i) => (
                <BlokObsahu key={i} blok={b} />
              ))}
            </div>
          )}

          {/* sousedé respektují filtr, se kterým návštěvník do detailu přišel */}
          <SousediRealizace
            slug={r.slug}
            rejstrik={polozkyRejstriku}
            vychoziPredchozi={
              predchozi ? { slug: predchozi.slug, titulek: predchozi.titulek } : null
            }
            vychoziDalsi={dalsi ? { slug: dalsi.slug, titulek: dalsi.titulek } : null}
          />
        </div>
      </section>
    </Stranka>
  );
}
