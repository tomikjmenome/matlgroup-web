import type { Metadata } from 'next';
import Stranka, { navSluzby } from '@/components/Stranka';
import Postup, { DalsiSluzby, type PostupData } from '@/components/Postup';
import ZastupneFotky from '@/components/Placeholder';
import { Hero, Dlazdice, GalerieCta, Faq, CtaPoptavka, CenikNaDotaz } from '@/components/Sekce';
import { poptavkaUrl } from '@/lib/sluzby';

/* Přeneseno z web/NakupProdej.dc.html.

   POZOR NA OBSAH: plán §25 uvádí, že pro tuhle službu neexistuje na starých
   webech žádný text ani ceník. Všechno níž vychází ze schváleného popisku
   na homepage. Co není ověřené, nese TODO-OBSAH. */

export const metadata: Metadata = {
  title: 'Nákup a prodej vozidel Brno — výběr, prověření, pojištění',
  description:
    'Najdeme vám auto a prověříme ho. Zařídíme pojištění včetně GAP. Prodáváme také čtyřkolky. Rodinná dílna v Rajhradicích u Brna.',
  alternates: { canonical: '/sluzby/nakup-a-prodej' },
};

const SLUG = 'nakup-a-prodej';

const postup: PostupData = {
  kotva: 'postup',
  sekceClass: 'mg-sec--dark',
  label: 'JAK TO PROBÍHÁ',
  h2: 'Od zadání po klíče',
  perex:
    'Nekupujete auto od nás, kupujete ho s námi — a to je rozdíl. Řekneme i to, když se vůz koupit nevyplatí.',
  kroky: [
    {
      h: 'Řeknete, co hledáte',
      zalozka: 'Zadání',
      t: 'Značka, rozpočet, na co budete auto používat. Čím konkrétnější zadání, tím rychleji se dá hledat — a tím míň prohlídek zbytečně objedete.',
    },
    {
      h: 'Najdeme vůz',
      zalozka: 'Výběr',
      t: 'Vyhledáme vozy, které zadání odpovídají, a rovnou vyřadíme ty, které mají v historii něco, co se nám nelíbí.',
    },
    {
      h: 'Prověříme ho',
      zalozka: 'Prověření',
      t: 'Vůz projdeme technicky — od stavu podvozku, který umíme posoudit líp než kdokoli, kdo antikorozi nedělá, po historii vozidla.',
    },
    {
      h: 'Pojištění a předání',
      zalozka: 'Předání',
      t: 'Zařídíme pojištění včetně GAP a předáme vůz. Když ho budete chtít rovnou ošetřit proti korozi, uděláme to u nás v dílně.',
    },
  ],
};

/* TODO-OBSAH: CELÉ FAQ čeká na potvrzení od klienta — pro nákup a prodej
   neexistuje žádný podklad (plán §25). */
const FAQ: [string, React.ReactNode][] = [
  [
    'Kolik za zprostředkování zaplatím?',
    /* TODO-OBSAH: doplnit skutečný model odměny */
    'Cenu řekneme podle toho, co přesně potřebujete zařídit. Ozvěte se a domluvíme se předem — nikdy se nedozvíte cenu až na konci.',
  ],
  [
    'Můžu si nechat prověřit auto, které jsem už našel?',
    /* TODO-OBSAH: potvrdit, že se tahle služba nabízí samostatně */
    'Ano, ozvěte se s konkrétním vozem a domluvíme prohlídku.',
  ],
  [
    'Co je GAP a potřebuju ho?',
    'GAP kryje rozdíl mezi pořizovací cenou vozu a částkou, kterou pojišťovna vyplatí při totální škodě nebo krádeži — auto totiž mezitím ztrácí hodnotu. Dává smysl hlavně u nových a dražších vozů, u starší ojetiny většinou ne. Řekneme rovnou, jestli se to ve vašem případě vyplatí.',
  ],
  [
    'Prodáváte i čtyřkolky?',
    'Ano, čtyřkolky prodáváme. Napište, na co ji potřebujete, a řekneme, co máme.',
  ],
  [
    'Můžete nové auto rovnou ošetřit proti korozi?',
    <>
      Můžeme, děláme to u nás v dílně. U nového vozu je to nejlepší možný okamžik — podvozek ještě
      nemá za sebou zimu. Podrobnosti jsou na stránce{' '}
      <a href="/sluzby/antikoroze">antikorozní ochrany</a>.
    </>,
  ],
];

export default function NakupProdej() {
  const nav = navSluzby(SLUG, [
    ['Jak to probíhá', 'postup'],
    ['Pojištění a GAP', 'pojisteni'],
    ['Časté otázky', 'faq'],
    ['Ceník', 'cenik'],
  ]);

  return (
    <Stranka odkazy={nav.odkazy} odkazyMobil={nav.odkazyMobil}>
      <Hero
        cislo="02"
        nazev="Nákup a prodej"
        h1={
          <>
            Nákup
            <br />a prodej
          </>
        }
        lead="Najdeme vám auto a prověříme ho. Zařídíme pojištění včetně GAP. A protože podvozky ošetřujeme proti korozi denně, poznáme na voze věci, které v inzerátu nebývají."
        primarni={{ text: 'Řeknu, co hledám', href: poptavkaUrl(SLUG) }}
      />

      {/* 2. S ČÍM POMŮŽEME — bílá */}
      <section className="mg-sec">
        <div className="mg-wrap" data-reveal="">
          <span className="mg-sec__label">S ČÍM POMŮŽEME</span>
          <h2 className="mg-sec__h2" style={{ marginBottom: 26 }}>
            Od hledání po pojištění
          </h2>
          <Dlazdice
            polozky={[
              ['01', 'Najdeme vůz', 'PODLE ZADÁNÍ'],
              ['02', 'Prověříme ho', 'TECHNIKA I HISTORIE'],
              ['03', 'Pojištění a GAP', 'ZAŘÍDÍME ZA VÁS'],
              ['04', 'Čtyřkolky', 'PRODEJ ZE SKLADU'],
            ]}
          />
          <div className="mg-prose" style={{ marginTop: 28, maxWidth: 820 }}>
            <p>
              Pomůžeme s <strong>nákupem i prodejem</strong> — ať už auto sháníte, nebo se ho
              potřebujete zbavit za rozumnou cenu. Kromě osobních vozů{' '}
              <strong>prodáváme čtyřkolky</strong>.
            </p>
            <p>
              Výhodu máme v tom, že vozy denně ošetřujeme proti korozi. Když si lehneme pod auto,{' '}
              <strong>víme, na co se dívat</strong> — a poznáme rozdíl mezi normálním stářím a
              podvozkem, který někdo narychlo přestříkal, aby se dobře prodával.
            </p>
            {/* ROZHODNUTO 2026-08-10: jde o zprostředkování na objednávku, ne o sklad
                vozů. Výpis vozidel na prodej se NEDĚLÁ a je vyloučený z rozsahu. */}
          </div>
        </div>
      </section>

      <Postup data={postup} />

      {/* 4. POJIŠTĚNÍ A GAP — šedá */}
      <section className="mg-sec mg-sec--alt" id="pojisteni">
        <div className="mg-wrap" data-reveal="">
          <span className="mg-sec__label">POJIŠTĚNÍ A GAP</span>
          <h2 className="mg-sec__h2">Pojištění vyřídíme za vás</h2>
          <div className="mg-prose">
            <p>
              K vozu <strong>zařídíme pojištění včetně GAP</strong>. GAP je připojištění, které řeší
              rozdíl mezi tím, co za auto zaplatíte, a tím, co vám pojišťovna vyplatí při totální
              škodě nebo krádeži — protože vůz mezitím ztratí na hodnotě. U nového nebo nedávno
              pořízeného auta je to rozdíl v desítkách tisíc.
            </p>
            {/* TODO-OBSAH: se kterými pojišťovnami firma spolupracuje a za jakých
                podmínek se GAP sjednává. Bez toho zůstává text obecný. */}
            <p>
              Neplatíte za to zvlášť — vyřízení je součástí toho, že vám auto pomáháme koupit.
            </p>
          </div>

          <ZastupneFotky popisky={['Fotka — prohlídka vozu', 'Fotka — předání vozu']} />

          <GalerieCta
            slug={SLUG}
            h="Podívejte se, co jsme prodali"
            t={
              <>
                Vozy a čtyřkolky — <strong style={{ color: '#fff' }}>fotky z dílny</strong>.
              </>
            }
          />
        </div>
      </section>

      <Faq polozky={FAQ} />

      <CenikNaDotaz
        slug={SLUG}
        h2="Ceny"
        upozorneni={{
          h: 'Ceník připravujeme',
          t: 'U téhle služby se cena odvíjí od toho, co všechno je potřeba zařídit — jinak vypadá vyhledání konkrétního vozu a jinak samostatná prohlídka auta, které jste už našli. Zavolejte a řekneme částku dopředu.',
        }}
        caption="ROZSAH SLUŽEB — ZÁVAZNOU CENU DOSTANETE PŘEDEM"
        hlavicka={['Služba', 'Rozsah', 'Cena']}
        radky={[
          ['Vyhledání vozu', 'dle zadání', 'na dotaz', 'ask'],
          ['Prohlídka a prověření', 'konkrétní vůz', 'na dotaz', 'ask'],
          ['Zprostředkování prodeje', 'váš vůz', 'na dotaz', 'ask'],
          ['Pojištění včetně GAP', 'k pořizovanému vozu', 'zařídíme', 'free'],
          ['Čtyřkolky', 'dle modelu', 'na dotaz', 'ask'],
        ]}
        poznamka={
          <>
            Ceny uvádíme <strong>bez DPH</strong>. Co bude stát vaše zakázka, řekneme{' '}
            <strong>před</strong> tím, než začneme cokoli zařizovat.
          </>
        }
      />

      <CtaPoptavka
        slug={SLUG}
        h="Hledáte auto?"
        t="Napište značku, rozpočet a na co auto potřebujete. Nejrychlejší je ale zavolat — jednáte přímo s majitelem, ne s call centrem."
      />

      <DalsiSluzby aktivni={SLUG} />
    </Stranka>
  );
}
