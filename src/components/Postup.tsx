import { SLUZBY, sluzbaUrl } from '@/lib/sluzby';

/* ============================================================
   Sekce „jak to probíhá" — přenesená z tools/slides.js.

   Zůstává JEDINÝM místem, kde markup slideshow existuje. Podstránka
   služby ho nepíše znovu, jen dodá data (CLAUDE.md §1.1).

   Chování (překlikávání, autoplay po doscrollování, pauza pod kurzorem,
   swipe, klávesnice, ARIA) obsluhuje [data-slides] v assets/js/main.js —
   je obecné a na obsahu nezávislé. Vzhled řeší .mg-slides v site.css.

   Kroky bez fotky dostanou obřího ducha čísla kroku, takže sekce vypadá
   hotově i předtím, než klient dodá fotodokumentaci.
   ============================================================ */

export type Krok = {
  h: string;
  t: string;
  /** popisek záložky; když chybí, použije se nadpis */
  zalozka?: string;
  foto?: string;
  alt?: string;
};

export type PostupData = {
  kotva?: string;
  sekceClass?: string;
  label?: string;
  h2: string;
  perex?: string;
  interval?: number;
  kroky: Krok[];
};

const dvojciferne = (n: number) => String(n).padStart(2, '0');

export default function Postup({ data, id = 'krok' }: { data: PostupData; id?: string }) {
  const { kroky } = data;
  if (kroky.length < 2) throw new Error('Postup: potřebuju aspoň dva kroky');

  const celkem = dvojciferne(kroky.length);
  const interval = data.interval ?? 9000;

  return (
    <section
      className={`mg-sec${data.sekceClass ? ' ' + data.sekceClass : ''}`}
      id={data.kotva}
    >
      <div className="mg-wrap" data-reveal="">
        <span className="mg-sec__label">{data.label ?? 'JAK TO PROBÍHÁ'}</span>
        <h2 className="mg-sec__h2">{data.h2}</h2>
        {data.perex && (
          <div className="mg-prose" style={{ marginBottom: 40 }}>
            <p>{data.perex}</p>
          </div>
        )}

        <div
          className="mg-slides"
          data-slides=""
          data-interval={interval}
          style={{ ['--kroku' as string]: kroky.length }}
        >
          <div className="mg-slides__stage">
            {kroky.map((k, n) => {
              const c = dvojciferne(n + 1);
              return (
                <div
                  key={c}
                  className={`mg-slides__slide${n === 0 ? ' is-active' : ''}`}
                  role="tabpanel"
                  id={`${id}-panel-${c}`}
                  aria-labelledby={`${id}-tab-${c}`}
                >
                  <div className="mg-slides__media">
                    {k.foto ? (
                      <img className="img-load" data-src={k.foto} alt={k.alt ?? k.h} />
                    ) : (
                      /* TODO-FOTO: doplnit fotku kroku, pak zmizí zástupné číslo */
                      <span className="mg-slides__ph">{c}</span>
                    )}
                  </div>
                  <div className="mg-slides__body">
                    <span className="mg-slides__kicker">
                      KROK {c} / {celkem}
                    </span>
                    <h3 className="mg-slides__h">{k.h}</h3>
                    <span className="mg-slides__rule" />
                    <p className="mg-slides__t">{k.t}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div
            className="mg-slides__tabs"
            role="tablist"
            aria-label="Kroky postupu"
            style={{ ['--kroku' as string]: kroky.length }}
          >
            {kroky.map((k, n) => {
              const c = dvojciferne(n + 1);
              const prvni = n === 0;
              return (
                <button
                  key={c}
                  className="mg-slides__tab"
                  type="button"
                  role="tab"
                  id={`${id}-tab-${c}`}
                  aria-controls={`${id}-panel-${c}`}
                  aria-selected={prvni}
                  tabIndex={prvni ? 0 : -1}
                >
                  <span className="mg-slides__tabn">{c}</span>
                  <span className="mg-slides__tabh">{k.zalozka ?? k.h}</span>
                  <span className="mg-slides__bar" />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- blok „další služby" (přeneseno z tools/sluzby.js) ----------
   Světlá sekce schválně: odděluje tmavé CTA od tmavé patičky (§1.3). */
export function DalsiSluzby({ aktivni }: { aktivni: string }) {
  return (
    <section className="mg-sec" style={{ paddingTop: 56, paddingBottom: 64 }}>
      <div className="mg-wrap" data-reveal="">
        <span className="mg-sec__label">VŠECHNY SLUŽBY</span>
        <h2 className="mg-sec__h2" style={{ marginBottom: 26 }}>
          Co pro vás ještě uděláme
        </h2>
        <div className="mg-more" data-reveal-po="">
          {SLUZBY.map((s) =>
            s.slug === aktivni ? (
              <span key={s.slug} className="mg-more__i mg-more__i--current" aria-current="page">
                <span className="mg-more__n">{s.n}</span>
                <span className="mg-more__h">{s.h}</span>
                <span className="mg-more__a">PRÁVĚ ČTETE</span>
              </span>
            ) : (
              <a key={s.slug} className="mg-more__i" href={sluzbaUrl(s.slug)}>
                <span className="mg-more__n">{s.n}</span>
                <span className="mg-more__h">{s.h}</span>
                <span className="mg-more__a">ZOBRAZIT →</span>
              </a>
            )
          )}
        </div>
      </div>
    </section>
  );
}
