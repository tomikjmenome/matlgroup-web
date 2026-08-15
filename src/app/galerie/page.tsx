import type { Metadata } from 'next';
import Stranka from '@/components/Stranka';
import { FIRMA } from '@/lib/sluzby';
import {
  nactiRealizace,
  SLUZBY_NAZVY,
  nabidkyFiltru,
  rokPridani,
  fotky,
  textProHledani,
  cestaFotky,
} from '@/lib/galerie';

/* Přeneseno z web/galerie.html.

   Dlaždice se renderují na serveru, ne v prohlížeči — vyhledávače je tak
   vidí i bez JS. Filtrování, hledání, řazení a „načíst další" obsluhuje
   [data-gallery-grid] v main.js nad hotovým HTML; markup a data-atributy
   proto musí zůstat přesně takhle. */

/* Galerie se NESMÍ předgenerovat při buildu.
   Dva důvody, oba praktické:
   1. Obsah spravuje klient v adminu — předgenerovaná stránka by ho ukazovala
      až po dalším buildu, takže by úprava „nefungovala".
   2. Build v Dockeru běží bez databáze. Předgenerování by se do ní pokusilo
      sáhnout a image by se nepostavil.
   Až bude admin hotový, jde tohle vyměnit za cache + revalidatePath po uložení. */
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Galerie realizací — antikoroze, detailing, přeprava',
  description:
    'Fotky z našich zakázek. Filtrujte podle služby, značky nebo roku a podívejte se, co jsme na takovém voze dělali.',
  alternates: { canonical: '/galerie' },
};

const NAV = [
  { text: '← Zpět na úvod', href: '/', nahoru: true },
  { text: 'Služby', href: '/#sluzby-g' },
  { text: 'O nás', href: '/#onas-g' },
  { text: 'Recenze', href: '/#recenze-g' },
  { text: 'Kontakt', href: '/#kontakt-g' },
  { text: 'Poptávka', href: '/poptavka' },
];

const NAV_M = [
  { text: 'Služby', href: '/#sluzby-m' },
  { text: 'O nás', href: '/#onas-m' },
  { text: 'Recenze', href: '/#recenze-m' },
  { text: 'Kontakt', href: '/#kontakt-m' },
  { text: 'Poptávka', href: '/poptavka' },
  { text: '← Zpět na úvod', href: '/', nahoru: true },
];

export default async function Galerie() {
  const realizace = await nactiRealizace();
  const { sluzby, znacky, roky } = await nabidkyFiltru();

  return (
    <Stranka odkazy={NAV} odkazyMobil={NAV_M}>
      <header className="mg-phero mg-phero--slim">
        <div className="mg-tex" />
        <div className="mg-phero__accent" />
        <div className="mg-phero__in mg-wrap">
          <nav className="mg-crumbs" aria-label="Drobečková navigace" style={{ marginBottom: 18 }}>
            <a href="/">Úvod</a>
            <span>›</span>
            <span style={{ color: '#fff' }}>Galerie</span>
          </nav>
          <span className="mg-phero__kicker">NAŠE PRÁCE</span>
          <h1 className="mg-phero__h1">
            Galerie
            <br />
            realizací
          </h1>
          <p className="mg-phero__lead">
            Každou zakázku dokumentujeme. Vyberte si službu, značku nebo rok a projděte si, co jsme
            na takovém voze dělali.
          </p>
        </div>
      </header>

      <section className="mg-sec">
        <div className="mg-wrap g-layout">
          <aside className="g-side" data-gallery-side="" aria-label="Filtry galerie">
            <button className="g-side__toggle" type="button" data-side-toggle="" aria-expanded="false">
              <span>Filtry a hledání</span>
              <span className="g-side__badge" data-side-badge="" hidden />
            </button>

            <div className="g-side__body">
              <div className="g-side__blok">
                <div className="g-search">
                  <svg
                    className="g-search__ico"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <circle cx="11" cy="11" r="7" />
                    <path d="m20 20-3.6-3.6" />
                  </svg>
                  <input
                    className="g-search__in"
                    type="search"
                    data-gallery-search=""
                    placeholder="Hledat…"
                    aria-label="Hledat v galerii"
                    autoComplete="off"
                  />
                  <button
                    className="g-search__x"
                    type="button"
                    data-search-clear=""
                    aria-label="Vymazat hledání"
                    hidden
                  >
                    ×
                  </button>
                </div>
              </div>

              <div
                className="g-side__blok"
                role="group"
                aria-label="Filtr podle služby"
                data-filter-chips="sluzba"
                data-value=""
              >
                <h2 className="g-side__h">Služba</h2>
                <div className="g-opts">
                  <button className="g-opt is-on" type="button" data-value="" aria-pressed="true">
                    <span className="g-opt__t">Vše</span>
                    <span className="g-opt__n" data-chip-count="" />
                  </button>
                  {sluzby.map((s) => (
                    <button
                      key={s}
                      className="g-opt"
                      type="button"
                      data-value={s}
                      aria-pressed="false"
                    >
                      <span className="g-opt__t">{SLUZBY_NAZVY[s] ?? s}</span>
                      <span className="g-opt__n" data-chip-count="" />
                    </button>
                  ))}
                </div>
              </div>

              <div className="g-side__blok">
                <h2 className="g-side__h">Vozidlo</h2>
                <label className="g-field">
                  <span>Značka</span>
                  <select data-filter="znacka" defaultValue="">
                    <option value="">Všechny značky</option>
                    {znacky.map((z) => (
                      <option key={z} value={z}>
                        {z}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="g-field">
                  <span>Rok přidání</span>
                  <select data-filter="pridano" defaultValue="">
                    <option value="">Všechny roky</option>
                    {roky.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <button className="g-reset" type="button" data-filter-reset="" hidden>
                <span>Zrušit všechny filtry</span>
              </button>
            </div>
          </aside>

          <div className="g-main">
            <div className="g-head">
              <p className="g-head__count" data-gallery-count="" role="status" aria-live="polite" />
            </div>

            <div className="g-grid" data-gallery-grid="">
              {realizace.map((r) => {
                const n = fotky(r).length;
                const meta = [r.znacka, r.rok].filter(Boolean).join(' · ');
                return (
                  <a
                    key={r.slug}
                    className="g-item"
                    href={`/galerie/${r.slug}`}
                    data-sluzba={r.sluzba}
                    data-znacka={r.znacka ?? ''}
                    data-pridano={rokPridani(r)}
                    data-datum={r.datum ?? ''}
                    data-featured={r.featured ? '1' : '0'}
                    data-hledat={textProHledani(r)}
                  >
                    <span className="g-item__media">
                      {r.nahled ? (
                        <img
                          className="img-load g-item__img"
                          data-src={cestaFotky(r.nahled.src)}
                          alt={r.nahled.alt}
                          width={800}
                          height={600}
                        />
                      ) : (
                        <span className="g-item__ph" aria-hidden="true">
                          {(SLUZBY_NAZVY[r.sluzba] ?? '?').charAt(0)}
                        </span>
                      )}
                    </span>
                    {r.demo && <span className="g-item__demo">UKÁZKA</span>}
                    {n > 1 && <span className="g-item__fotky">{n} fotek</span>}
                    <span className="g-item__info">
                      <span className="g-item__sluzba">{SLUZBY_NAZVY[r.sluzba] ?? r.sluzba}</span>
                      <span className="g-item__h">{r.titulek}</span>
                      {meta && <span className="g-item__meta">{meta}</span>}
                    </span>
                  </a>
                );
              })}
            </div>

            <div className="mg-empty mg-empty--light" data-gallery-empty="" hidden>
              <span className="mg-empty__tex" />
              <span className="mg-empty__h">Nic takového tu zatím není</span>
              <p className="mg-empty__t">
                Pro tuhle kombinaci filtrů nemáme žádnou realizaci. Zkuste filtry uvolnit — nebo nám
                rovnou zavolejte, řekneme vám, jestli takový vůz děláme.
              </p>
              <button className="mg-btn mg-btn--dark mg-btn--md" type="button" data-filter-reset="">
                <span>Zrušit filtry</span>
              </button>
            </div>

            <div className="g-more">
              <button
                className="mg-btn mg-btn--dark mg-btn--md"
                type="button"
                data-gallery-more=""
                hidden
              >
                <span>Načíst další</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="mg-cta">
        <div className="mg-cta__accent" />
        <div className="mg-cta__tex" />
        <div className="mg-cta__in mg-wrap">
          <div>
            <h2 className="mg-cta__h">Chcete to samé pro svoje auto?</h2>
            <p className="mg-cta__t">
              Zavolejte a řekneme vám rovnou, co má u vašeho vozu smysl a co ne. Prohlídka a odhad
              jsou zdarma.
            </p>
          </div>
          <div className="mg-cta__btns">
            <a className="mg-btn mg-btn--red mg-btn--lg" href={FIRMA.telHref}>
              <span>{FIRMA.telText}</span>
            </a>
            <a
              className="mg-btn mg-btn--ghost mg-btn--lg"
              href="https://wa.me/420732760085"
              target="_blank"
              rel="noopener"
            >
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      </section>
    </Stranka>
  );
}
