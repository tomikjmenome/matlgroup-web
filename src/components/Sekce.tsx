import { FIRMA, poptavkaUrl } from '@/lib/sluzby';

/* Opakující se bloky podstránky služby. Existují jen jednou, aby se šest
   stránek nerozešlo — přesně to pravidlo z CLAUDE.md §1: když něco chybí,
   rozšíří se sdílená komponenta, nedělá se nová varianta. */

/* ---------- hero (tmavé, sekce 1) ---------- */
export function Hero({
  cislo,
  nazev,
  h1,
  lead,
  primarni,
  sekundarniTel = true,
}: {
  cislo: string;
  /** název v drobečkové navigaci */
  nazev: string;
  /** nadpis; <br> se zapisuje jako pole řádků */
  h1: React.ReactNode;
  lead: React.ReactNode;
  primarni: { text: string; href: string };
  sekundarniTel?: boolean;
}) {
  return (
    <header className="mg-phero">
      <div className="mg-tex" />
      <div className="mg-phero__accent" />
      <div className="mg-phero__in mg-wrap">
        <nav className="mg-crumbs" aria-label="Drobečková navigace" style={{ marginBottom: 20 }}>
          <a href="/">Úvod</a>
          <span>›</span>
          <a href="/#sluzby-g">Služby</a>
          <span>›</span>
          <span style={{ color: '#fff' }}>{nazev}</span>
        </nav>
        <span className="mg-phero__kicker" data-heroline="">
          SLUŽBA {cislo}
        </span>
        <h1 className="mg-phero__h1" data-heroline="">
          {h1}
        </h1>
        <p className="mg-phero__lead" data-heroline="">
          {lead}
        </p>
        <div className="mg-phero__cta" data-heroline="">
          <a className="mg-btn mg-btn--red mg-btn--lg" href={primarni.href}>
            <span>{primarni.text}</span>
          </a>
          {sekundarniTel && (
            <a className="mg-btn mg-btn--ghost mg-btn--lg" href={FIRMA.telHref}>
              <span>Zavolat {FIRMA.telText}</span>
            </a>
          )}
        </div>
      </div>
    </header>
  );
}

/* ---------- čtyři dlaždice „co umíme" ---------- */
export function Dlazdice({ polozky }: { polozky: [string, string, string][] }) {
  return (
    <div className="mg-more mg-more--4" data-reveal-po="">
      {polozky.map(([n, h, a]) => (
        <span className="mg-more__i" key={n}>
          <span className="mg-more__n">{n}</span>
          <span className="mg-more__h">{h}</span>
          <span className="mg-more__a">{a}</span>
        </span>
      ))}
    </div>
  );
}

/* ---------- pruh s odkazem do galerie ---------- */
export function GalerieCta({
  slug,
  h,
  t,
}: {
  slug: string;
  h: string;
  t: React.ReactNode;
}) {
  return (
    <a className="g-cta" href={`/galerie?sluzba=${slug}`} style={{ marginTop: 26 }}>
      <span className="g-cta__bg">
        <span className="g-cta__accent" />
        <span className="g-cta__tex" />
      </span>
      <span style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 8 }}>
        <span
          style={{
            font: "italic 900 34px/0.95 'Barlow Condensed',sans-serif",
            textTransform: 'uppercase',
            color: '#fff',
          }}
        >
          {h}
        </span>
        <span style={{ font: "400 16.5px 'Barlow',sans-serif", color: '#9a9da1' }}>{t}</span>
      </span>
      <span className="g-cta__btn">
        <span>
          Projít celou galerii <span className="g-cta__arrow">→</span>
        </span>
      </span>
    </a>
  );
}

/* ---------- FAQ (bílá sekce) ----------
   POZOR na tvar markupu. site.css cílí na `.mg-faq details` a `.mg-faq summary`,
   žádné třídy `mg-faq__i` ani `mg-faq__q` neexistují — a `+`, které se při
   otevření otáčí o 45°, je <span> uvnitř <summary>, ne pseudo-element.

   Ve statické verzi měly Antikoroze a Přeprava span správně, ale čtyři novější
   stránky ho neměly a nesly navíc ty neexistující třídy — jejich FAQ tak bylo
   bez ukazatele. Tady je to sjednocené na jednom místě, takže se to nemůže
   znovu rozejít. */
export function Faq({
  h2 = 'Na co se ptáte nejčastěji',
  polozky,
}: {
  h2?: string;
  polozky: [string, React.ReactNode][];
}) {
  return (
    <section className="mg-sec" id="faq">
      <div className="mg-wrap" data-reveal="">
        <span className="mg-sec__label">ČASTÉ OTÁZKY</span>
        <h2 className="mg-sec__h2">{h2}</h2>
        <div className="mg-faq">
          {polozky.map(([q, a]) => (
            <details key={q}>
              <summary>
                {q}
                <span>+</span>
              </summary>
              <div className="mg-faq__a">{a}</div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- závěrečné CTA (tmavé, sekce 7) ---------- */
export function CtaPoptavka({
  slug,
  h,
  t,
  tlacitko = 'Nezávazná poptávka',
}: {
  slug: string;
  h: string;
  t: React.ReactNode;
  tlacitko?: string;
}) {
  return (
    <section className="mg-cta" id="poptavka">
      <div className="mg-cta__accent" />
      <div className="mg-cta__tex" />
      <div className="mg-cta__in mg-wrap">
        <div>
          <h2 className="mg-cta__h">{h}</h2>
          <p className="mg-cta__t">{t}</p>
        </div>
        <div className="mg-cta__btns">
          <a className="mg-btn mg-btn--red mg-btn--lg" href={poptavkaUrl(slug)}>
            <span>{tlacitko}</span>
          </a>
          <a className="mg-btn mg-btn--ghost mg-btn--lg" href={FIRMA.telHref}>
            <span>Zavolat {FIRMA.telText}</span>
          </a>
        </div>
      </div>
    </section>
  );
}

/* ---------- ceník „na dotaz" (šedá sekce) ----------
   Pro služby bez ověřeného ceníku. Vymyšlená čísla by se stejně nedala
   dodržet — CLAUDE.md §2. */
export function CenikNaDotaz({
  slug,
  h2,
  upozorneni,
  caption,
  hlavicka,
  radky,
  poznamka,
  tlacitko = 'Chci cenovou nabídku',
}: {
  slug: string;
  h2: string;
  upozorneni: { h: string; t: string };
  caption: string;
  hlavicka: [string, string, string];
  radky: [string, string, string, 'ask' | 'free'][];
  poznamka: React.ReactNode;
  tlacitko?: string;
}) {
  return (
    <section className="mg-sec mg-sec--alt" id="cenik">
      <div className="mg-wrap" data-reveal="">
        <span className="mg-sec__label">CENÍK</span>
        <h2 className="mg-sec__h2">{h2}</h2>

        <div className="mg-notice">
          <div>
            <span className="mg-notice__h">{upozorneni.h}</span>
            <p className="mg-notice__t">{upozorneni.t}</p>
          </div>
        </div>

        <table className="mg-price">
          <caption>{caption}</caption>
          <thead>
            <tr>
              {hlavicka.map((th) => (
                <th scope="col" key={th}>
                  {th}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {radky.map(([a, b, c, typ]) => (
              <tr key={a + b}>
                <td>{a}</td>
                <td>{b}</td>
                <td className={`mg-price__val mg-price__val--${typ}`}>{c}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mg-price__note">{poznamka}</p>

        <div style={{ marginTop: 26, display: 'flex', flexWrap: 'wrap', gap: 14 }}>
          <a className="mg-btn mg-btn--dark mg-btn--md" href={poptavkaUrl(slug)}>
            <span>{tlacitko}</span>
          </a>
        </div>
      </div>
    </section>
  );
}
