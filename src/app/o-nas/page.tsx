import type { Metadata } from 'next';
import Stranka from '@/components/Stranka';
import ZastupneFotky from '@/components/Placeholder';
import { CtaPoptavka } from '@/components/Sekce';
import { DalsiSluzby } from '@/components/Postup';
import { FIRMA } from '@/lib/sluzby';

/* NOVÁ STRÁNKA — ve statické verzi neexistovala, „O nás" byla jen kotva
   na homepage (#onas-g / #onas-m). Fáze 1 v plánu §16 ji ale vyžaduje jako
   samostatnou stránku a mapa přesměrování §22.2 na ni míří ze starých webů
   (/index.php/o-nas → /o-nas), takže bez ní by se ty odkazy zahodily.

   Text vychází ze schválené kopie na homepage a z ověřených údajů
   v plánu §23 (firemní údaje) a §24.9 (claimy ze starých webů).
   Co ověřené není, nese TODO-OBSAH. */

export const metadata: Metadata = {
  title: 'O nás — rodinná dílna v Rajhradicích u Brna',
  description:
    'Jsme rodinná dílna v Rajhradicích u Brna. Jednáte vždy napřímo s majitelem, který na vašem voze také osobně pracuje.',
  alternates: { canonical: '/o-nas' },
};

const NAV = [
  { text: '← Zpět na úvod', href: '/', nahoru: true },
  { text: 'Služby', href: '/#sluzby-g' },
  { text: 'Galerie', href: '/galerie' },
  { text: 'Kontakt', href: '/kontakt' },
  { text: 'Poptávka', href: '/poptavka' },
];

const NAV_M = [
  { text: 'Služby', href: '/#sluzby-m' },
  { text: 'Galerie', href: '/galerie' },
  { text: 'Kontakt', href: '/kontakt' },
  { text: 'Poptávka', href: '/poptavka' },
  { text: '← Zpět na úvod', href: '/', nahoru: true },
];

export default function ONas() {
  return (
    <Stranka odkazy={NAV} odkazyMobil={NAV_M}>
      <header className="mg-phero mg-phero--slim">
        <div className="mg-tex" />
        <div className="mg-phero__accent" />
        <div className="mg-phero__in mg-wrap">
          <nav className="mg-crumbs" aria-label="Drobečková navigace" style={{ marginBottom: 18 }}>
            <a href="/">Úvod</a>
            <span>›</span>
            <span style={{ color: '#fff' }}>O nás</span>
          </nav>
          <span className="mg-phero__kicker">O NÁS</span>
          <h1 className="mg-phero__h1">
            U nás nejste
            <br />
            číslo zakázky
          </h1>
          <p className="mg-phero__lead">
            Jsme rodinná dílna v Rajhradicích u Brna. Když nám svěříte auto, jednáte vždy napřímo
            s majitelem — a než bude hotovo, usadíme vás ke kávě.
          </p>
        </div>
      </header>

      {/* 2. KDO JSME — bílá */}
      <section className="mg-sec">
        <div className="mg-wrap" data-reveal="">
          <span className="mg-sec__label">KDO JSME</span>
          <h2 className="mg-sec__h2">Jednáte s tím, kdo na autě dělá</h2>
          <div className="mg-prose" style={{ maxWidth: 820 }}>
            <p>
              Jsme rodinná dílna v Rajhradicích u Brna. Když nám svěříte auto,{' '}
              <strong>jednáte vždy napřímo s majitelem — Václavem Mátlem</strong> — který na vašem
              voze také osobně pracuje. Žádná přepážka, žádné přepojování: vše vysvětlíme lidsky,
              ukážeme na fotkách a doporučíme jen to, co váš vůz opravdu potřebuje.
            </p>
            <p>
              To má jeden praktický důsledek, který stojí za to říct dopředu:{' '}
              <strong>kapacita je omezená</strong>. Termíny se domlouvají předem a „hned teď" slíbit
              nejde. Výměnou za to víte, kdo se o vaše auto stará.
            </p>
            <p>
              Pod jednou střechou fungují tři firmy —{' '}
              <strong>Sežeňkáru.cz, Ochranné vosky a Matl Group</strong>. Pro vás je to jedno místo,
              kde se postaráme o antikorozi, nákup a prodej, čištění, polepy, přepravu i pneuservis.
            </p>
          </div>
        </div>
      </section>

      {/* 3. JAK PRACUJEME — šedá */}
      <section className="mg-sec mg-sec--alt" id="jak-pracujeme">
        <div className="mg-wrap" data-reveal="">
          <span className="mg-sec__label">JAK PRACUJEME</span>
          <h2 className="mg-sec__h2">Čtyři věci, na kterých si zakládáme</h2>
          <div className="mg-more mg-more--4" data-reveal-po="">
            {[
              ['01', 'Prohlídka zdarma', 'VČETNĚ KALKULACE'],
              ['02', 'Fotodokumentace', 'KE KAŽDÉ ZAKÁZCE'],
              ['03', 'Cena předem', 'ŽÁDNÁ PŘEKVAPENÍ'],
              ['04', 'Řekneme i ne', 'KDYŽ TO NEMÁ SMYSL'],
            ].map(([n, h, a]) => (
              <span className="mg-more__i" key={n}>
                <span className="mg-more__n">{n}</span>
                <span className="mg-more__h">{h}</span>
                <span className="mg-more__a">{a}</span>
              </span>
            ))}
          </div>

          <div className="mg-prose" style={{ marginTop: 28, maxWidth: 820 }}>
            <p>
              <strong>Prvotní prohlídku včetně návrhu realizace a cenové kalkulace děláme
              zdarma.</strong> Bez fyzické prohlídky vozu se u antikoroze do práce nepouštíme —
              nedá se od stolu poznat, v jakém stavu podvozek doopravdy je.
            </p>
            <p>
              Ke každé zakázce dostanete <strong>kompletní fotodokumentaci</strong>. Archivujeme si
              ji i my, kvůli případné reklamaci. Část práce si můžete prohlédnout{' '}
              <a href="/galerie">v galerii</a>.
            </p>
            <p>
              A když u vašeho vozu něco nedává smysl, řekneme to — i když nám tím zakázka uteče.
              Prohnilé nosné díly antikoroze nezachrání a je poctivější to říct na prohlídce než po
              zaplacení.
            </p>
          </div>

          {/* TODO-FOTO: podle plánu §26 chybí portrét Václava Mátla (2–3 varianty),
              exteriér provozovny a interiér dílny se zázemím. Návštěvník musí
              poznat, kam jede — bez fotky provozovny je to jen adresa. */}
          <ZastupneFotky popisky={['Fotka — Václav Mátl v dílně', 'Fotka — provozovna zvenku']} />
        </div>
      </section>

      {/* 4. ÚDAJE — bílá */}
      <section className="mg-sec" id="udaje">
        <div className="mg-wrap" data-reveal="">
          <span className="mg-sec__label">FIREMNÍ ÚDAJE</span>
          <h2 className="mg-sec__h2">Kdo za tím stojí</h2>
          <div className="mg-prose" style={{ maxWidth: 820 }}>
            <p>
              <strong>Matl Group s.r.o.</strong>
              <br />
              {FIRMA.ulice}, {FIRMA.psc} {FIRMA.obec}
              <br />
              areál stolařství Mátl
            </p>
            {/* TODO-OBSAH: IČO a DIČ všech subjektů — v patičce je to zatím
                vedené jako (DOPLNIT). Bez identifikačních údajů web nesplňuje
                to, co se od firemní prezentace čeká. */}
            <p>
              <a href={FIRMA.telHref}>{FIRMA.telText}</a> ·{' '}
              <a href={`mailto:${FIRMA.email}`}>{FIRMA.email}</a>
            </p>
          </div>
        </div>
      </section>

      <CtaPoptavka
        slug=""
        h="Chcete se na něco zeptat?"
        t="Zavolejte a domluvíme se napřímo. Prvotní prohlídku a kalkulaci děláme zdarma."
        tlacitko="Napsat poptávku"
      />

      <DalsiSluzby aktivni="" />
    </Stranka>
  );
}
