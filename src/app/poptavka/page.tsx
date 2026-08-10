import type { Metadata } from 'next';
import Stranka from '@/components/Stranka';
import { SLUZBY, FIRMA } from '@/lib/sluzby';

/* Přeneseno z web/poptavka.html.

   Formulář zatím NEODESÍLÁ. Obsluhuje ho [data-form-todo] v main.js, které
   odeslání zachytí a nabídne telefon a e-mail — poptávka tak neodejde do
   prázdna (CLAUDE.md §3). Napojení čeká na dvě věci: backend a hlavně
   informaci od majitele, na jaký e-mail mají poptávky chodit.

   TODO-BACKEND: napojit odesílání (plán §10). Neposílat přímo z VPS —
   nová IP nemá reputaci a zprávy skončí ve spamu; patří na to evropská
   služba (viz doporučení k hostingu). */

export const metadata: Metadata = {
  title: 'Poptávka a kontakt',
  description:
    'Napište si o cenu. Vyberte službu, popište vůz a ozveme se zpravidla týž den. Rajhradice u Brna, Opatovická 8.',
  alternates: { canonical: '/poptavka' },
};

const NAV = [
  { text: '← Všechny služby', href: '/#sluzby-g', nahoru: true },
  { text: 'Galerie', href: '/galerie' },
  { text: 'Formulář', href: '#formular' },
  { text: 'Kde nás najdete', href: '#kde-nas-najdete' },
];

const NAV_M = [
  { text: 'Poptávkový formulář', href: '#formular' },
  { text: 'Kde nás najdete', href: '#kde-nas-najdete' },
  { text: 'Galerie', href: '/galerie' },
  { text: '← Všechny služby', href: '/#sluzby-m', nahoru: true },
];

export default function Poptavka() {
  return (
    <Stranka odkazy={NAV} odkazyMobil={NAV_M}>
      <header className="mg-phero mg-phero--slim">
        <div className="mg-tex" />
        <div className="mg-phero__accent" />
        <div className="mg-phero__in mg-wrap">
          <nav className="mg-crumbs" aria-label="Drobečková navigace" style={{ marginBottom: 18 }}>
            <a href="/">Úvod</a>
            <span>›</span>
            <span style={{ color: '#fff' }}>Poptávka</span>
          </nav>
          <span className="mg-phero__kicker">POPTÁVKA A KONTAKT</span>
          <h1 className="mg-phero__h1">
            Napište si
            <br />o cenu
          </h1>
          <p className="mg-phero__lead">
            Nejrychlejší je zavolat — jednáte přímo s majitelem, ne s call centrem. Nebo vyplňte
            formulář a přiložte pár fotek vozu; ozveme se zpravidla týž den.
          </p>
        </div>
      </header>

      <section className="mg-cta">
        <div className="mg-cta__accent" />
        <div className="mg-cta__tex" />
        <div className="mg-cta__in mg-wrap">
          <div>
            <h2 className="mg-cta__h">Nejrychleji telefonem</h2>
            <p className="mg-cta__t">
              Zavolejte a řekneme cenu rovnou. Prvotní prohlídku a kalkulaci děláme zdarma.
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

      <section className="mg-sec" id="formular">
        <div className="mg-wrap" data-reveal="">
          <span className="mg-sec__label">POPTÁVKOVÝ FORMULÁŘ</span>
          <h2 className="mg-sec__h2">Co s vozem potřebujete?</h2>
          <p className="mg-prose" style={{ marginBottom: 28 }}>
            Vyberte službu a napište pár slov. Pokud si nejste jistí, co přesně potřebujete, nechte
            „Nevím, poraďte mi" — ozveme se a projdeme to spolu.
          </p>

          <form className="mg-form" data-form-todo="" noValidate>
            <div className="mg-field mg-form__row--full">
              <label htmlFor="f-sluzba">O jakou službu máte zájem</label>
              {/* předvyplní main.js podle ?sluzba= v adrese — odkazy z podstránek
                  a z kalkulačky sem službu posílají */}
              <select id="f-sluzba" name="sluzba" data-sluzba-select="" defaultValue="">
                <option value="">Nevím, poraďte mi</option>
                {SLUZBY.map((s) => (
                  <option key={s.slug} value={s.slug}>
                    {s.h}
                  </option>
                ))}
              </select>
            </div>

            <div className="mg-field">
              <label htmlFor="f-jmeno">Jméno a příjmení *</label>
              <input id="f-jmeno" name="jmeno" type="text" autoComplete="name" required />
            </div>
            <div className="mg-field">
              <label htmlFor="f-tel">Telefon *</label>
              <input id="f-tel" name="telefon" type="tel" autoComplete="tel" required />
            </div>
            <div className="mg-field">
              <label htmlFor="f-mail">E-mail</label>
              <input id="f-mail" name="email" type="email" autoComplete="email" />
            </div>
            <div className="mg-field">
              <label htmlFor="f-vuz">Značka, model a rok vozu</label>
              <input
                id="f-vuz"
                name="vuz"
                type="text"
                placeholder="např. Škoda Octavia 2016"
              />
            </div>
            <div className="mg-field mg-form__row--full">
              <label htmlFor="f-zprava">Co potřebujete</label>
              <textarea
                id="f-zprava"
                name="zprava"
                placeholder="Stručně popište, co s vozem chcete řešit."
              />
            </div>

            {/* Dvě samostatná zaškrtávátka, ne jedno společné — plán §10 */}
            <label className="mg-check mg-form__row--full">
              <input type="checkbox" name="souhlas_gdpr" required />
              <span>
                Souhlasím se zpracováním osobních údajů za účelem vyřízení této poptávky. *
              </span>
            </label>
            <label className="mg-check mg-form__row--full">
              <input type="checkbox" name="souhlas_newsletter" />
              <span>Chci občas dostat e-mailem novinky a akce. (nepovinné)</span>
            </label>

            <div
              className="mg-form__row--full"
              style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 16 }}
            >
              <button className="mg-btn mg-btn--red mg-btn--md" type="submit">
                <span>Odeslat poptávku</span>
              </button>
              <span className="mg-form__note" style={{ margin: 0 }}>
                * povinné pole
              </span>
            </div>

            <p className="mg-form__note" data-form-msg="" hidden />
          </form>
        </div>
      </section>

      <section className="mg-sec mg-sec--alt" id="kde-nas-najdete">
        <div className="mg-wrap" data-reveal="">
          <span className="mg-sec__label">KDE NÁS NAJDETE</span>
          <h2 className="mg-sec__h2">Rajhradice u Brna</h2>
          <div className="mg-prose" style={{ marginBottom: 26 }}>
            <p>
              <strong>
                {FIRMA.ulice}, {FIRMA.psc} {FIRMA.obec}
              </strong>
              <br />
              areál stolařství Mátl
            </p>
            <p>
              <a href={FIRMA.telHref}>{FIRMA.telText}</a> ·{' '}
              <a href={`mailto:${FIRMA.email}`}>{FIRMA.email}</a>
              <br />
              Otevřeno po telefonické domluvě.
            </p>
          </div>
          <div style={{ height: 420, background: '#1b1d20', border: '1px solid #E4E4E1' }}>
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
        </div>
      </section>
    </Stranka>
  );
}
