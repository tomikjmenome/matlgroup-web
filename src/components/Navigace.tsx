import { FIRMA } from '@/lib/sluzby';
import { IkonaTelefon } from './Ikony';

/* Navigace přenesená z tools/partials.js. Markup i třídy zůstávají stejné,
   mění se jen zdroj odkazů — místo pole v pages.js je to prop.

   `nahoru: true` označí odkaz „← Všechny služby" / „← Zpět na úvod“. */
export type Odkaz = { text: string; href: string; nahoru?: boolean };

const LOGO_TMAVE = '/assets/media/748b7f3b-4647-4deb-a417-37d1e6d5c639.png';

/* Desktopová lišta. Prázdný <span> pod logem drží logo ve stejné výšce na
   všech stránkách — bez něj se ve flex-column vycentruje a sedí o pár px níž. */
export function Navigace({ odkazy }: { odkazy: Odkaz[] }) {
  return (
    <nav className="mg-nav mg-only-d" data-shrinknav="">
      <a className="mg-nav__brand" href="/" aria-label="Matl Automotive Group — úvodní stránka">
        <img className="mg-nav__logo" src={LOGO_TMAVE} alt="Matl Automotive Group" />
        <span className="mg-nav__sub">
          <br />
        </span>
      </a>
      <div className="mg-nav__links">
        {odkazy.map((o) => (
          <a
            key={o.href + o.text}
            className={`mg-nav__link${o.nahoru ? ' mg-nav__link--up' : ''}`}
            href={o.href}
          >
            {o.text}
          </a>
        ))}
        <a className="mg-btn mg-btn--dark" href={FIRMA.telHref}>
          <span>{FIRMA.telText}</span>
        </a>
      </div>
    </nav>
  );
}

export function NavigaceMobil({ odkazy }: { odkazy: Odkaz[] }) {
  return (
    <nav className="mg-navm mg-only-m">
      <a className="mg-navm__brand" href="/" aria-label="Matl Automotive Group — úvodní stránka">
        <img className="mg-navm__logo" src={LOGO_TMAVE} alt="Matl Automotive Group" />
      </a>
      <div className="mg-navm__actions">
        <a className="mg-navm__call" href={FIRMA.telHref} aria-label="Zavolat">
          <IkonaTelefon />
        </a>
        <details data-mmenu="" style={{ position: 'static' }}>
          <summary className="mg-navm__burger" aria-label="Menu">
            <span />
            <span />
            <span />
          </summary>
          <div className="mg-navm__panel" data-mpanel="">
            {odkazy.map((o) => (
              <a
                key={o.href + o.text}
                className={`mg-navm__link${o.nahoru ? ' mg-navm__link--up' : ''}`}
                href={o.href}
              >
                {o.text}
              </a>
            ))}
            <div className="mg-navm__cta">
              <a className="mg-btn mg-btn--dark mg-btn--block" href={FIRMA.telHref}>
                <span>Zavolat {FIRMA.telText}</span>
              </a>
            </div>
          </div>
        </details>
      </div>
    </nav>
  );
}
