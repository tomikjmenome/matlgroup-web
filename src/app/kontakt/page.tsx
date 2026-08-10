import type { Metadata } from 'next';
import Stranka from '@/components/Stranka';
import { Socialni } from '@/components/Ikony';
import { FIRMA, poptavkaUrl } from '@/lib/sluzby';

/* NOVÁ STRÁNKA — ve statické verzi neexistovala, „Kontakt" byl jen kotva
   na homepage (#kontakt-g / #kontakt-m). Fáze 1 v plánu §16 ji vyžaduje
   samostatně a mapa přesměrování §22.2 na ni míří hned ze dvou starých
   domén (/index.php/kontakt → /kontakt).

   Mapa i adresa jsou stejné jako na stránce poptávky — schválně: člověk,
   který hledá „kudy k vám", nemá být nucený projít poptávkovým formulářem. */

export const metadata: Metadata = {
  title: 'Kontakt — Opatovická 8, Rajhradice u Brna',
  description:
    'Matl Automotive Group, Opatovická 8, 664 61 Rajhradice u Brna. Telefon 732 760 085, info@matlgroup.cz. Otevřeno po telefonické domluvě.',
  alternates: { canonical: '/kontakt' },
};

const NAV = [
  { text: '← Zpět na úvod', href: '/', nahoru: true },
  { text: 'Služby', href: '/#sluzby-g' },
  { text: 'O nás', href: '/o-nas' },
  { text: 'Galerie', href: '/galerie' },
  { text: 'Poptávka', href: '/poptavka' },
];

const NAV_M = [
  { text: 'Služby', href: '/#sluzby-m' },
  { text: 'O nás', href: '/o-nas' },
  { text: 'Galerie', href: '/galerie' },
  { text: 'Poptávka', href: '/poptavka' },
  { text: '← Zpět na úvod', href: '/', nahoru: true },
];

export default function Kontakt() {
  return (
    <Stranka odkazy={NAV} odkazyMobil={NAV_M}>
      <header className="mg-phero mg-phero--slim">
        <div className="mg-tex" />
        <div className="mg-phero__accent" />
        <div className="mg-phero__in mg-wrap">
          <nav className="mg-crumbs" aria-label="Drobečková navigace" style={{ marginBottom: 18 }}>
            <a href="/">Úvod</a>
            <span>›</span>
            <span style={{ color: '#fff' }}>Kontakt</span>
          </nav>
          <span className="mg-phero__kicker">KONTAKT</span>
          <h1 className="mg-phero__h1">Kde nás najdete</h1>
          <p className="mg-phero__lead">
            Nejrychlejší je zavolat — vše domluvíme napřímo. Jezdí se na objednání, takže si před
            návštěvou raději zavolejte.
          </p>
          <div className="mg-phero__cta">
            <a className="mg-btn mg-btn--red mg-btn--lg" href={FIRMA.telHref}>
              <span>Zavolat {FIRMA.telText}</span>
            </a>
            <a className="mg-btn mg-btn--ghost mg-btn--lg" href={poptavkaUrl()}>
              <span>Napsat poptávku</span>
            </a>
          </div>
        </div>
      </header>

      {/* 2. ÚDAJE — bílá */}
      <section className="mg-sec">
        <div className="mg-wrap" data-reveal="">
          <span className="mg-sec__label">SPOJENÍ</span>
          <h2 className="mg-sec__h2">Adresa a spojení</h2>

          <div className="mg-price-duo">
            <div className="mg-prose">
              <h3 className="mg-sec__h3">Provozovna</h3>
              <p>
                <strong>
                  {FIRMA.ulice}, {FIRMA.psc} {FIRMA.obec}
                </strong>
                <br />
                areál stolařství Mátl
              </p>
              <p>
                <strong>Otevřeno po telefonické domluvě.</strong> Nejsme prodejna s otevírací dobou
                — jezdí se na objednání, ať se vám někdo skutečně věnuje.
              </p>
              <p>
                <a
                  className="mg-btn mg-btn--dark mg-btn--md"
                  href="/assets/contact/matl-group.vcf"
                  download
                >
                  <span>Uložit kontakt do telefonu</span>
                </a>
              </p>
            </div>

            <div className="mg-prose">
              <h3 className="mg-sec__h3">Spojení</h3>
              <p>
                Telefon: <a href={FIRMA.telHref}>{FIRMA.telText}</a>
                <br />
                E-mail: <a href={`mailto:${FIRMA.email}`}>{FIRMA.email}</a>
                <br />
                WhatsApp:{' '}
                <a href="https://wa.me/420732760085" target="_blank" rel="noopener">
                  napsat zprávu
                </a>
              </p>
              <p>
                <strong>Matl Group s.r.o.</strong>
                <br />
                Jedna skupina, tři firmy pod jednou střechou:
                <br />
                Sežeňkáru.cz · Ochranné vosky · Matl Group
              </p>
              {/* TODO-OBSAH: IČO a DIČ — v patičce vedené jako (DOPLNIT) */}
              <h3 className="mg-sec__h3" style={{ marginTop: 26 }}>
                Sledujte nás
              </h3>
              <Socialni />
            </div>
          </div>
        </div>
      </section>

      {/* 3. MAPA — šedá */}
      <section className="mg-sec mg-sec--alt" id="mapa">
        <div className="mg-wrap" data-reveal="">
          <span className="mg-sec__label">MAPA</span>
          <h2 className="mg-sec__h2">Rajhradice u Brna</h2>
          <div style={{ height: 460, background: '#1b1d20', border: '1px solid #E4E4E1' }}>
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d216.03207241473626!2d16.634499739924866!3d49.0904911538759!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x4712c1d200282ea7%3A0x71bf8a8f70bd44c6!2zU2XFvmXFiGvDoXJ1LmN6IHMuci5vLg!5e1!3m2!1scs!2scz!4v1784524558740!5m2!1scs!2scz"
              width="100%"
              height="100%"
              style={{ border: 0, display: 'block' }}
              loading="lazy"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
              title="Mapa — Opatovická 8, 664 61 Rajhradice"
            />
          </div>
          {/* TODO-FOTO: fotka provozovny zvenku (plán §26) — návštěvník musí
              poznat, kam jede. Mapa sama o sobě nestačí, areál není označený. */}
        </div>
      </section>

      <section className="mg-cta">
        <div className="mg-cta__accent" />
        <div className="mg-cta__tex" />
        <div className="mg-cta__in mg-wrap">
          <div>
            <h2 className="mg-cta__h">Dáme vaše auto dohromady</h2>
            <p className="mg-cta__t">
              Nejrychlejší je zavolat — vše domluvíme napřímo. Nebo napište poptávku a přiložte pár
              fotek vozu.
            </p>
          </div>
          <div className="mg-cta__btns">
            <a className="mg-btn mg-btn--red mg-btn--lg" href={FIRMA.telHref}>
              <span>Zavolat {FIRMA.telText}</span>
            </a>
            <a className="mg-btn mg-btn--ghost mg-btn--lg" href={poptavkaUrl()}>
              <span>Napsat poptávku</span>
            </a>
          </div>
        </div>
      </section>
    </Stranka>
  );
}
