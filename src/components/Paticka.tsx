import { SLUZBY, sluzbaUrl, FIRMA } from '@/lib/sluzby';
import { Socialni } from './Ikony';

/* Patička přenesená z tools/partials.js.

   Jedna věcná změna oproti statické verzi: odkazy na služby dřív mířily
   na kotvu #sluzby-g na homepage, protože čtyři služby vlastní stránku
   neměly („Nákup a prodej · Detailing" byl jeden odkaz na rozcestník).
   Teď má stránku každá, takže se vypisují z registru a míří přímo na ni. */

const LOGO_BILE = '/assets/media/e50ef4c6-83f6-4ae4-a96a-efd81e74224e.png';
const TAGLINE = 'Jedna skupina, tři firmy pod jednou střechou:';
const FIRMY = 'Sežeňkáru.cz · Ochranné vosky · Matl Group';

export function Paticka() {
  return (
    <footer className="mg-footer mg-only-d">
      <div className="mg-footer__grid">
        <div className="mg-footer__col" style={{ gap: 10 }}>
          <img className="mg-footer__logo" src={LOGO_BILE} alt="Matl Automotive Group" />
          <span className="mg-footer__tag">
            {TAGLINE}
            <br />
            {FIRMY}
          </span>
        </div>
        <div className="mg-footer__col">
          <strong className="mg-footer__h">Služby</strong>
          {SLUZBY.map((s) => (
            <a className="mg-footer__link" key={s.slug} href={sluzbaUrl(s.slug)}>
              {s.h}
            </a>
          ))}
        </div>
        <div className="mg-footer__col">
          <strong className="mg-footer__h">Kontakt</strong>
          <a className="mg-footer__link mg-footer__link--strong" href={FIRMA.telHref}>
            {FIRMA.telText}
          </a>
          <a className="mg-footer__link" href={`mailto:${FIRMA.email}`}>
            {FIRMA.email}
          </a>
          <span className="mg-footer__txt">
            {FIRMA.ulice}, {FIRMA.obec}
          </span>
          <span className="mg-footer__txt">Otevřeno po telefonické domluvě</span>
        </div>
        <div className="mg-footer__col">
          <strong className="mg-footer__h">Sledujte nás</strong>
          <Socialni />
        </div>
      </div>
      <div className="mg-footer__bottom">
        <span>
          © 2026 Matl Group s.r.o. · IČO/DIČ všech subjektů (DOPLNIT) ·{' '}
          <a href="/ochrana-osobnich-udaju">Ochrana osobních údajů</a> ·{' '}
          <a href="/zasady-cookies">Zásady cookies</a>
        </span>
      </div>
    </footer>
  );
}

export function PatickaMobil() {
  return (
    <footer className="mg-footerm mg-only-m">
      <div className="mg-footerm__wrap">
        <div className="mg-footerm__col" style={{ gap: 6 }}>
          <img className="mg-footerm__logo" src={LOGO_BILE} alt="Matl Automotive Group" />
          <span className="mg-footerm__tag">
            {TAGLINE}
            <br />
            {FIRMY}
          </span>
        </div>
        <div className="mg-footerm__cols">
          <div className="mg-footerm__col">
            <strong className="mg-footerm__h">Služby</strong>
            {SLUZBY.map((s) => (
              <a className="mg-footerm__link" key={s.slug} href={sluzbaUrl(s.slug)}>
                {s.h}
              </a>
            ))}
          </div>
          <div className="mg-footerm__col">
            <strong className="mg-footerm__h">Kontakt</strong>
            <a className="mg-footerm__link mg-footerm__link--strong" href={FIRMA.telHref}>
              {FIRMA.telText}
            </a>
            <a className="mg-footerm__link" href={`mailto:${FIRMA.email}`}>
              {FIRMA.email}
            </a>
            <span className="mg-footerm__txt">
              {FIRMA.ulice}, {FIRMA.obec}
            </span>
            <span className="mg-footerm__txt">Otevřeno po telefonické domluvě</span>
          </div>
        </div>
        <Socialni mobil />
        <div className="mg-footerm__bottom">
          <span>
            © 2026 Matl Group s.r.o. · <a href="/ochrana-osobnich-udaju">Ochrana osobních údajů</a> ·{' '}
            <a href="/zasady-cookies">Zásady cookies</a>
          </span>
        </div>
      </div>
    </footer>
  );
}
