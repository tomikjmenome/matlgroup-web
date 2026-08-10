import type { Metadata } from 'next';
import Stranka, { navSluzby } from '@/components/Stranka';
import Postup, { DalsiSluzby, type PostupData } from '@/components/Postup';
import { Hero, Faq, CtaPoptavka, CenikNaDotaz } from '@/components/Sekce';
import { FIRMA, poptavkaUrl } from '@/lib/sluzby';

/* Přeneseno z web/Antikoroze.dc.html.
   Unikátní prvek stránky je posuvník před/po (plán §4). */

export const metadata: Metadata = {
  title: 'Antikorozní ochrana podvozku Brno — vosk a dutiny',
  description:
    'Antikorozní ochrana podvozku a dutin voskem. Prohlídka a odhad zdarma, ke každé zakázce fotodokumentace před a po. Rajhradice u Brna.',
  alternates: { canonical: '/sluzby/antikoroze' },
};

const SLUG = 'antikoroze';

const postup: PostupData = {
  kotva: 'postup',
  sekceClass: 'mg-sec--dark',
  label: 'POSTUP',
  h2: 'Jak to u nás probíhá',
  perex:
    'Pět kroků, žádný z nich se nepřeskakuje. Nejdelší je příprava — a právě na ní je poznat rozdíl mezi prací a nástřikem přes špínu.',
  kroky: [
    {
      h: 'Prohlídka a domluva',
      zalozka: 'Prohlídka',
      t: 'Auto vyzvedneme na zvedáku a podíváme se, v jakém stavu podvozek reálně je. Řekneme rozsah, cenu a termín — bez toho nic neděláme.',
    },
    {
      h: 'Očištění podvozku',
      zalozka: 'Očištění',
      t: 'Tlaková voda, odmaštění, mechanické odstranění povrchové koroze. Podvozek musí být suchý a čistý, jinak vosk nedrží.',
    },
    {
      h: 'Zakrytí a příprava',
      zalozka: 'Příprava',
      t: 'Zalepíme brzdy, výfuk, senzory a všechno, kam vosk nepatří. Tahle část zabere nejvíc času a je na ní vidět, jestli se práce dělá pořádně.',
    },
    {
      h: 'Nástřik vosku a dutin',
      zalozka: 'Nástřik',
      t: 'Podvozek dostane vrstvu vosku, dutiny se plní sondou zevnitř — prahy, dveře, podélníky, nosníky.',
    },
    {
      h: 'Kontrola a předání',
      zalozka: 'Předání',
      t: 'Vosk necháme zatáhnout, auto zkontrolujeme a předáme s fotkami před a po. Fotky si necháváme i my — kvůli případné reklamaci.',
    },
  ],
};

const FAQ: [string, React.ReactNode][] = [
  [
    'Jak dlouho antikorozní ochrana vydrží?',
    'Záleží na typu ochrany a na tom, jak auto jezdí. Doporučujeme kontrolu jednou ročně — obvykle stačí lokální doplnění na místech, která dostávají nejvíc, ne celý nový nástřik.',
  ],
  [
    'Jak dlouho mi auto zůstane v dílně?',
    'Běžná zakázka je na jeden až dva dny — nejvíc času sežere čištění a zakrývání, ne samotný nástřik. Přesný termín potvrdíme po prohlídce.',
  ],
  [
    'Dá se ošetřit i vůz, který už rez má?',
    'Ano, povrchovou korozi mechanicky odstraníme a plochu ošetříme. Prohnilé nosné díly ale antikoroze nezachrání — na prohlídce vám řekneme rovnou, co má a co nemá smysl.',
  ],
  [
    'Nebude vosk kapat na parkovišti?',
    'Po zatažení ne. Prvních pár dní se může objevit drobný otisk, proto auto předáváme až ve chvíli, kdy je vrstva stabilní.',
  ],
  [
    'Můžu po ošetření jezdit do myčky?',
    'Běžná mycí linka vosku nevadí. Vysokotlaké mytí podvozku zblízka mu ale ubližuje — tomu se vyhněte.',
  ],
  [
    'Máte na práci záruku?',
    /* TODO-OBSAH: znění záruky potvrdí klient */
    'Podmínky záruky upřesníme při objednávce. Ke každé zakázce dostanete fotodokumentaci před a po, kterou si archivujeme i my.',
  ],
];

export default function Antikoroze() {
  const nav = navSluzby(SLUG, [
    ['Postup', 'postup'],
    ['Naše práce', 'prace'],
    ['Časté otázky', 'faq'],
    ['Ceník', 'cenik'],
  ]);

  return (
    <Stranka odkazy={nav.odkazy} odkazyMobil={nav.odkazyMobil}>
      <Hero
        cislo="01"
        nazev="Antikorozní ochrana"
        h1={
          <>
            Antikorozní
            <br />
            ochrana
          </>
        }
        lead="Rez se nezastaví sama. Podvozek a dutiny ošetříme voskem tak, aby auto vydrželo dalších pár zim — a řekneme rovnou, jestli to u vašeho vozu ještě dává smysl."
        primarni={{ text: `Zavolat ${FIRMA.telText}`, href: FIRMA.telHref }}
        sekundarniTel={false}
      />

      {/* 2. PROČ TO ŘEŠIT — bílá */}
      <section className="mg-sec">
        <div className="mg-wrap" data-reveal="">
          <span className="mg-sec__label">PROČ TO ŘEŠIT</span>
          <h2 className="mg-sec__h2">
            Co antikoroze
            <br />
            vlastně dělá
          </h2>
          <div className="mg-prose">
            <p>
              Podvozek dostává od silnice všechno — sůl, kamení, vodu. Z výroby je chráněný, ale ta
              ochrana má životnost a po pár zimách přestává stačit. Jakmile se ochranná vrstva
              prodře, koroze se rozjede zespodu a člověk ji uvidí, až když je pozdě.
            </p>
            <p>
              <strong>
                Antikorozní ochrana je vosková vrstva, která se nanese na očištěný podvozek a
                nastříká do dutin.
              </strong>{' '}
              Nevytvrdne natvrdo — zůstane pružná, takže se s plechem hýbe a nepraská. Vytlačí
              vlhkost a zapouzdří místa, kam se člověk s běžnou údržbou nedostane.
            </p>
            <p>
              Dělá to smysl u vozu, který chcete ještě několik let jezdit, u čerstvě dovezeného
              auta, než ho poprvé zastihne zima, a u ojetiny před prodejem. Nedělá to smysl tam, kde
              už jsou nosné části prohnilé — to vám na prohlídce řekneme na rovinu, i když nám tím
              zakázka uteče.
            </p>
            {/* TODO-OBSAH: doplnit konkrétní typy ochrany (vosk / tělo / dutiny)
                dle plánu §24.2 — čeká na potvrzení klientem */}
          </div>
        </div>
      </section>

      <Postup data={postup} />

      {/* 4. UNIKÁTNÍ PRVEK — POSUVNÍK PŘED/PO — šedá */}
      <section className="mg-sec mg-sec--alt" id="prace">
        <div className="mg-wrap" data-reveal="">
          <span className="mg-sec__label">VÝSLEDEK</span>
          <h2 className="mg-sec__h2">Kousek naší práce</h2>
          <p className="mg-prose" style={{ marginBottom: 28 }}>
            Každou zakázku fotíme před i po. Chytněte rukojeť a táhněte — vlevo stav vozu při
            příjmu, vpravo hotová práce.
          </p>

          {/* TODO-FOTO: až klient dodá dvojici fotek téhož podvozku, stačí každý
              .mg-ba__ph nahradit <img class="img-load" data-src="…" alt="…">
              a smazat .mg-ba__note */}
          <div className="mg-ba" data-ba="" style={{ ['--pos' as string]: '50%', marginBottom: 26 }}>
            <div className="mg-ba__layer">
              <div className="mg-ba__ph">
                <span>Před</span>
              </div>
            </div>
            <div className="mg-ba__layer mg-ba__after">
              <div className="mg-ba__ph mg-ba__ph--after">
                <span>Po</span>
              </div>
            </div>
            <span className="mg-ba__tag mg-ba__tag--l">
              <span>PŘED</span>
            </span>
            <span className="mg-ba__tag mg-ba__tag--r">
              <span>PO</span>
            </span>
            <span className="mg-ba__note">Fotky z reálné zakázky sem doplníme</span>
            <input
              className="mg-ba__range"
              type="range"
              min="0"
              max="100"
              defaultValue="50"
              aria-label="Posuvník porovnání stavu před a po ošetření"
            />
            <div className="mg-ba__handle" />
          </div>

          <a className="g-cta" href="/galerie" style={{ marginTop: 0 }}>
            <span className="g-cta__bg">
              <span className="g-cta__accent" />
              <span className="g-cta__tex" />
            </span>
            <span
              style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 8 }}
            >
              <span
                style={{
                  font: "italic 900 34px/0.95 'Barlow Condensed',sans-serif",
                  textTransform: 'uppercase',
                  color: '#fff',
                }}
              >
                Tohle je jen zlomek naší práce
              </span>
              <span style={{ font: "400 16.5px 'Barlow',sans-serif", color: '#9a9da1' }}>
                Přes <strong style={{ color: '#fff' }}>1500 zdokumentovaných zakázek</strong> —
                fotky i videa z každé realizace.
              </span>
            </span>
            <span className="g-cta__btn">
              <span>
                Projít celou galerii <span className="g-cta__arrow">→</span>
              </span>
            </span>
          </a>
        </div>
      </section>

      <Faq h2="Na co se ptáte" polozky={FAQ} />

      <CenikNaDotaz
        slug={SLUG}
        h2="Orientační ceny"
        upozorneni={{
          h: 'Ceník dokončujeme',
          t: 'Konkrétní částky sem doplníme, jakmile je potvrdíme. Nechceme na web psát čísla, která pak u vašeho vozu nebudou platit — proto zatím „na dotaz". Zavolejte a cenu řekneme na místě.',
        }}
        caption="ROZSAH PRACÍ — ZÁVAZNOU CENU DOSTANETE PO PROHLÍDCE VOZU"
        hlavicka={['Rozsah', 'Kategorie vozu', 'Cena']}
        radky={[
          ['Ochrana podvozku', 'osobní vůz — malý', 'na dotaz', 'ask'],
          ['Ochrana podvozku', 'osobní vůz — střední / SUV', 'na dotaz', 'ask'],
          ['Ochrana podvozku', 'dodávka / velké SUV', 'na dotaz', 'ask'],
          ['Ochrana dutin', 'dle počtu dutin', 'na dotaz', 'ask'],
          ['Kompletní ochrana', 'podvozek + dutiny', 'na dotaz', 'ask'],
          ['Prohlídka a odhad', 'všechny vozy', 'zdarma', 'free'],
        ]}
        poznamka={
          <>
            Cena se odvíjí od velikosti vozu, stavu podvozku a zvoleného rozsahu. Pokud je potřeba
            víc čištění nebo odstranění koroze, řekneme to <strong>před</strong> zahájením práce, ne
            až na faktuře.
          </>
        }
        tlacitko="Chci cenovou nabídku"
      />

      <CtaPoptavka
        slug={SLUG}
        h="Napište si o cenu"
        t="Stačí značka, model a rok. Ozveme se zpravidla týž den. Nejrychlejší je ale zavolat — jednáte přímo s majitelem, ne s call centrem."
        tlacitko="Napsat poptávku"
      />

      <DalsiSluzby aktivni={SLUG} />
    </Stranka>
  );
}

/* TODO-MIGRACE: ceník antikoroze byl na starém webu vstupní branou pro hodně
   návštěvníků a plán §22.2 doporučuje dát mu vlastní URL /sluzby/antikoroze/cenik
   místo pouhé kotvy — Google při vyhodnocování přesměrování #kotvu ignoruje.
   Až ceník dostane od klienta reálná čísla, rozdělit na samostatnou stránku
   a upravit cíl v next.config.ts. */
