import type { Metadata } from 'next';
import Stranka, { navSluzby } from '@/components/Stranka';
import Postup, { DalsiSluzby, type PostupData } from '@/components/Postup';
import ZastupneFotky from '@/components/Placeholder';
import Kalkulacka from '@/components/Kalkulacka';
import { Hero, Dlazdice, GalerieCta, Faq, CtaPoptavka } from '@/components/Sekce';

/* Přeneseno z web/Preprava.dc.html.
   Unikátní prvek stránky je orientační kalkulačka ceny (plán §4). */

export const metadata: Metadata = {
  title: 'Přeprava vozidel Brno — krytý i otevřený přepravník',
  description:
    'Přeprava vozidel po ČR i do zahraničí krytým nebo otevřeným přepravníkem. Pojištěno do 18 mil. Kč, veze majitel firmy. Spočítejte si orientační cenu on-line.',
  alternates: { canonical: '/sluzby/preprava-vozidel' },
};

const SLUG = 'preprava-vozidel';

const postup: PostupData = {
  kotva: 'postup',
  sekceClass: 'mg-sec--dark',
  label: 'JAK TO PROBÍHÁ',
  h2: 'Od telefonu po předání',
  kroky: [
    {
      h: 'Ozvete se',
      zalozka: 'Poptávka',
      t: 'Zavoláte nebo pošlete poptávku. Potřebujeme vědět, co se veze, odkud, kam a v jakém je to stavu.',
    },
    {
      h: 'Potvrdíme cenu a termín',
      zalozka: 'Cena a termín',
      t: 'Podle trasy a typu přepravníku dostanete konkrétní částku. Až tehdy je nabídka závazná — kalkulačka na webu je jen orientační.',
    },
    {
      h: 'Naložíme',
      zalozka: 'Nakládka',
      t: 'Nepojízdné vozidlo natáhneme navijákem. Vůz na přepravníku upevníme a zdokumentujeme jeho stav při nakládce.',
    },
    {
      h: 'Předáme',
      zalozka: 'Předání',
      t: 'Vozidlo předáme na dohodnutém místě. Průběh vám hlásíme cestou — nemusíte volat, kde jsme.',
    },
  ],
};

const FAQ: [string, React.ReactNode][] = [
  [
    'Jak daleko jste ochotní jet?',
    'Běžně po celé republice a do okolních států — Slovensko, Rakousko, Německo, Polsko. Delší trasy nevylučujeme, ale cenu u nich počítáme individuálně, ne podle tabulky.',
  ],
  [
    'Převezete i nepojízdné nebo havarované auto?',
    'Ano. Nepojízdný vůz natáhneme na přepravník navijákem. Řekněte nám dopředu, jestli se dá řídit, jestli točí kola a jestli má klíče — podle toho víme, co si vzít s sebou.',
  ],
  [
    'Kdy zvolit krytý a kdy otevřený přepravník?',
    'Otevřený stačí na běžný převoz ojetiny nebo nepojízdného auta a je levnější. Krytý dává smysl u veteránů, sportovních vozů, čerstvého laku a všude, kde nechcete riskovat kamínky, sůl a déšť — a kde vozidlo nemá být vidět.',
  ],
  [
    'Co když se autu cestou něco stane?',
    'Přeprava je pojištěná do 18 milionů korun. Stav vozidla dokumentujeme při nakládce, takže je vždy jasné, s čím auto na přepravník najelo. U dražších vozů se dá sjednat dopojištění.',
  ],
  [
    'Jak rychle můžete vyjet?',
    /* TODO-OBSAH: potvrdit reálné lhůty a jestli firma dělá spěšné výjezdy */
    'Termín domlouváme dopředu — vozidlo veze majitel osobně a přepravník je jeden, takže „hned teď" slíbit nejde. Zavolejte a řekneme rovnou, kdy to reálně vychází.',
  ],
  [
    'Musím být u nakládky osobně?',
    'Nemusíte, pokud se domluvíme, kdo vozidlo předá a převezme a jak se dostaneme ke klíčům. Průběh vám hlásíme cestou, takže víte, kde auto je.',
  ],
];

export default function Preprava() {
  const nav = navSluzby(SLUG, [
    ['Jak to probíhá', 'postup'],
    ['Pojištění', 'pojisteni'],
    ['Časté otázky', 'faq'],
    ['Kalkulačka', 'kalkulacka'],
  ]);

  return (
    <Stranka odkazy={nav.odkazy} odkazyMobil={nav.odkazyMobil}>
      <Hero
        cislo="05"
        nazev="Přeprava vozidel"
        h1="Přeprava vozidel"
        lead="Krytým i otevřeným přepravníkem, pojištěno do 18 milionů korun. Za volantem sedí majitel firmy — o vaše auto se nestará nikdo cizí."
        primarni={{ text: 'Spočítat cenu přepravy', href: '#kalkulacka' }}
      />

      {/* 2. CO PŘEVEZEME — bílá */}
      <section className="mg-sec">
        <div className="mg-wrap" data-reveal="">
          <span className="mg-sec__label">CO PŘEVEZEME</span>
          <h2 className="mg-sec__h2" style={{ marginBottom: 26 }}>
            Od ojetiny po veterána
          </h2>
          <Dlazdice
            polozky={[
              ['01', 'Osobní vozy a SUV', 'POJÍZDNÉ I NEPOJÍZDNÉ'],
              ['02', 'Veteráni a sportovní vozy', 'KRYTÝ PŘEPRAVNÍK'],
              ['03', 'Havarovaná vozidla', 'NAVIJÁK · MANIPULACE'],
              ['04', 'Čtyřkolky a technika', 'PO DOHODĚ'],
            ]}
          />
        </div>
      </section>

      <Postup data={postup} />

      {/* 4. POJIŠTĚNÍ — šedá */}
      <section className="mg-sec mg-sec--alt" id="pojisteni">
        <div className="mg-wrap" data-reveal="">
          <span className="mg-sec__label">POJIŠTĚNÍ A ODPOVĚDNOST</span>
          <h2 className="mg-sec__h2">Vaše auto je kryté do 18 milionů</h2>
          <div className="mg-prose">
            <p>
              Přeprava je <strong>pojištěná do 18 000 000 Kč</strong>. Neposíláme na cestu
              brigádníka — <strong>přepravu zajišťuje výhradně majitel firmy</strong>, takže za stav
              vozidla ručí ten, s kým jste se domluvili.
            </p>
            <p>
              Vezete něco, co tuhle částku přesahuje?{' '}
              <strong>Dá se sjednat dopojištění na konkrétní přepravu</strong> — řekněte nám hodnotu
              vozu dopředu a domluvíme to před nakládkou.
            </p>
            <p>
              To je taky důvod, proč se termíny domlouvají dopředu: kapacita je jeden člověk a jeden
              přepravník, ne dispečink s deseti auty.
            </p>
            {/* TODO-OBSAH: název pojišťovny a číslo pojistné smlouvy — pokud je
                klient chce zveřejnit, výrazně to posílí důvěryhodnost.
                TODO-OBSAH: podmínky a orientační cena dopojištění. */}
          </div>

          <ZastupneFotky popisky={['Fotka — krytý přepravník', 'Fotka — nakládka vozu']} />

          <GalerieCta
            slug={SLUG}
            h="Tohle je jen zlomek naší práce"
            t={
              <>
                Každou přepravu dokumentujeme —{' '}
                <strong style={{ color: '#fff' }}>fotky i videa dostanete na WhatsApp</strong>.
              </>
            }
          />
        </div>
      </section>

      <Faq polozky={FAQ} />

      {/* 6. KALKULAČKA — šedá; unikátní prvek stránky (plán §4) */}
      <section className="mg-sec mg-sec--alt" id="kalkulacka">
        <div className="mg-wrap" data-reveal="">
          <span className="mg-sec__label">ORIENTAČNÍ CENA</span>
          <h2 className="mg-sec__h2">Kolik bude přeprava stát?</h2>
          <div className="mg-prose" style={{ marginBottom: 26 }}>
            <p>
              Zadejte, odkud a kam se má vozidlo přepravit. Spočítáme{' '}
              <strong>skutečnou vzdálenost po silnici</strong>, ne vzdušnou čarou, a k ní orientační
              cenu. Trvá to pár vteřin a k ničemu vás to nezavazuje.
            </p>
          </div>

          <Kalkulacka />

          {/* TODO-OBSAH: sazby v kalkulačce (assets/js/kalkulacka.js → TARIF)
              jsou ORIENTAČNÍ PLACEHOLDERY. Musí je potvrdit klient, než se web
              spustí — jinak se zákazník chytne ceny, která neplatí. */}
          <div className="mg-notice" style={{ marginTop: 28 }}>
            <div>
              <span className="mg-notice__h">Proč jen orientačně</span>
              <p className="mg-notice__t">
                Cena přepravy závisí na stavu vozidla, termínu, možnosti naložit zpáteční vůz
                a průjezdnosti místa nakládky. Kalkulačka počítá s běžnou situací — konečnou cenu
                vždy potvrdíme telefonicky nebo v odpovědi na poptávku.
              </p>
            </div>
          </div>
        </div>
      </section>

      <CtaPoptavka
        slug={SLUG}
        h="Potřebujete něco převézt?"
        t="Napište odkud, kam a co se veze. Nejrychlejší je ale zavolat — jednáte přímo s majitelem, ne s call centrem."
      />

      <DalsiSluzby aktivni={SLUG} />
    </Stranka>
  );
}
