import type { Metadata } from 'next';
import Stranka, { navSluzby } from '@/components/Stranka';
import Postup, { DalsiSluzby, type PostupData } from '@/components/Postup';
import ZastupneFotky from '@/components/Placeholder';
import { Hero, Dlazdice, GalerieCta, Faq, CtaPoptavka } from '@/components/Sekce';
import { poptavkaUrl } from '@/lib/sluzby';

/* Přeneseno z web/Cisteni.dc.html.
   Obsah stojí na ověřených cenících — matlgroup-web-plan.md §24.6 a §24.7.

   Unikátní prvek stránky jsou balíčky vedle sebe (plán §4). Interiér
   a exteriér se v nich záměrně NESČÍTAJÍ do jedné ceny: jsou to dva
   samostatné ceníky a součet by vypadal jako ověřená cena, přitom by byl
   vymyšlený. */

export const metadata: Metadata = {
  title: 'Čištění a detailing vozidel Brno — interiér i exteriér',
  description:
    'Čištění interiéru i exteriéru, tepování, parní čištění plastů, ochrana laku voskem. Programy od 2 000 Kč bez DPH. Rajhradice u Brna.',
  alternates: { canonical: '/sluzby/cisteni-a-detailing' },
};

const SLUG = 'cisteni-a-detailing';

const postup: PostupData = {
  kotva: 'postup',
  sekceClass: 'mg-sec--dark',
  label: 'JAK TO PROBÍHÁ',
  h2: 'Od prohlídky po předání',
  perex:
    'Program vybíráme podle toho, v jakém stavu auto reálně je — ne podle toho, co se nejlíp prodává.',
  kroky: [
    {
      h: 'Prohlídka a výběr programu',
      zalozka: 'Prohlídka',
      t: 'Podíváme se na vůz a doporučíme program. U nadprůměrného znečištění — psí chlupy, skvrny, pryskyřice — řekneme rovnou, co se dá reálně zachránit.',
    },
    {
      h: 'Exteriér',
      zalozka: 'Exteriér',
      t: 'Tlakové předmytí, ruční mytí aktivní pěnou, oplach a vysušení. U vyšších programů i kola, podběhy, víčko nádrže a mezidveřní prostor.',
    },
    {
      h: 'Interiér',
      zalozka: 'Interiér',
      t: 'Detailní vysávání včetně koberečků a kufru, parní čištění plastů, u programu 3 mokré čištění koberců, sedaček a textilních částí.',
    },
    {
      h: 'Ochrana',
      zalozka: 'Ochrana',
      t: 'Ochrana plastů, vyleštění skel z obou stran, u exteriéru 3 aplikace vosku a přípravku na pneumatiky. Kůže dostane ošetření a balzamování.',
    },
    {
      h: 'Předání',
      zalozka: 'Předání',
      t: 'Auto si prohlédnete s námi. Po mokrém čištění textilu počítejte se sušením zhruba 24 hodin — vyzvednutí proto plánujeme až na další den.',
    },
  ],
};

type Balik = {
  n: string;
  h: string;
  t: string;
  ceny: [string, string][];
  co: string[];
  top?: boolean;
};

const BALIKY: Balik[] = [
  {
    n: '01',
    h: 'Základ',
    t: 'Auto po zimě, před prodejem nebo prostě „ať je čisto".',
    ceny: [
      ['Interiér 1', '2 000 Kč'],
      ['Exteriér 1', 'od 2 000 Kč'],
    ],
    co: [
      'Základní vysávání včetně koberečků a kufru',
      'Otření plastů, vyleštění čelního skla',
      'Tlakové předmytí a ruční mytí aktivní pěnou',
      'Oplach a vysušení',
    ],
  },
  {
    n: '02',
    h: 'Komplet',
    t: 'Parní čištění plastů a mytí do detailu — rozdíl je vidět i po měsíci.',
    ceny: [
      ['Interiér 2', '3 000 Kč'],
      ['Exteriér 2', 'od 3 000 Kč'],
    ],
    co: [
      'Detailní vysávání včetně koberečků a kufru',
      'Parní čištění plastů a jejich ochrana',
      'Vyleštění vnitřní strany skel, otření zádveří',
      'Mytí včetně kol, podběhů a víčka nádrže',
      'Mezidveřní prostor a závěrečné dosušení',
    ],
    /* TODO-OBSAH: potvrdit, který balíček se má doporučovat. Zvýraznění je
       zatím na prostředním — bývá to nejčastější volba, ale je to obchodní
       rozhodnutí klienta, ne naše. */
    top: true,
  },
  {
    n: '03',
    h: 'Prémium',
    t: 'Mokré čištění textilu i vosk na lak. Auto u nás přespí — sušení trvá zhruba 24 hodin.',
    ceny: [
      ['Interiér 3 textil', '4 500 Kč'],
      ['Interiér 3 kůže', 'od 6 000 Kč'],
      ['Exteriér 3', 'od 5 000 Kč'],
    ],
    co: [
      'Mokré čištění koberců, sedaček a textilních částí',
      'Vyleštění skel z obou stran, mezidveřní prostor',
      'U kůže čištění, ošetření a balzamování',
      'Aplikace vosku a přípravku na pneumatiky',
    ],
  },
];

const MIMO_BALICKY: [string, string, string][] = [
  ['INTERIÉR DETAIL', 'individuální program na míru', 'dle požadavků'],
  ['INTERIÉR SPECIAL', 'psí chlupy, skvrny, pryskyřice, žvýkačky', 'dle stavu'],
  ['Korekce laku a rozleštění', 'škrábance a matný lak', 'individuálně'],
  ['Keramická ochrana laku', 'dlouhodobá ochrana', 'individuálně'],
];

/* TODO-OBSAH: znění odpovědí potvrdí klient. Fakta pocházejí z ověřených
   ceníků (plán §24.6 a §24.7), formulace jsou naše. */
const FAQ: [string, React.ReactNode][] = [
  [
    'Jak dlouho bude auto u vás?',
    'U základních programů řádově hodiny. Jakmile se ale tepují textilní potahy, přidejte zhruba 24 hodin na sušení — auto si proto obvykle vyzvedáváte až další den.',
  ],
  [
    'Který program si mám vybrat?',
    'Nemusíte vybírat po telefonu. Přijeďte, podíváme se na vůz a doporučíme program podle toho, v jakém stavu opravdu je. Nemá smysl platit tepování tam, kde stačí důkladné vysátí.',
  ],
  [
    'Zvládnete psí chlupy nebo skvrny?',
    'Ano, na to máme program INTERIÉR SPECIAL. Cena se určuje podle stavu, protože u zaschlých skvrn, pryskyřice nebo žvýkaček předem nikdo poctivě neslíbí, že zmizí beze zbytku. Řekneme odhad, až vůz uvidíme.',
  ],
  [
    'Děláte keramickou ochranu laku?',
    'Ano — korekce laku, rozleštění i keramická ochrana. Necení se podle tabulky, jde o individuální kalkulaci a termín se domlouvá předem.',
  ],
  [
    'Vyčistíte i kůži?',
    'Ano. Program INTERIÉR 3 KŮŽE obsahuje všechno z textilní varianty a navíc čištění kožených prvků s ošetřením a balzamováním.',
  ],
  [
    'Jsou ceny konečné?',
    'Ceny v ceníku jsou bez DPH. U programů s cenou „od" a u individuálních prací závisí částka na velikosti vozu a stavu — vždycky ji řekneme před zahájením práce, ne až na faktuře.',
  ],
];

export default function Cisteni() {
  const nav = navSluzby(SLUG, [
    ['Jak to probíhá', 'postup'],
    ['Termíny a sušení', 'terminy'],
    ['Časté otázky', 'faq'],
    ['Ceník', 'cenik'],
  ]);

  return (
    <Stranka odkazy={nav.odkazy} odkazyMobil={nav.odkazyMobil}>
      <Hero
        cislo="03"
        nazev="Čištění a detailing"
        h1={
          <>
            Čištění
            <br />a detailing
          </>
        }
        lead="Interiér, exteriér i renovace laku. Program vybíráme podle toho, v jakém stavu auto opravdu je — a řekneme dopředu, co z něj půjde dostat a co ne."
        primarni={{ text: 'Prohlédnout programy', href: '#cenik' }}
      />

      {/* 2. CO UMÍME — bílá */}
      <section className="mg-sec">
        <div className="mg-wrap" data-reveal="">
          <span className="mg-sec__label">CO UMÍME</span>
          <h2 className="mg-sec__h2" style={{ marginBottom: 26 }}>
            Od vysátí po keramiku
          </h2>
          <Dlazdice
            polozky={[
              ['01', 'Interiér', '3 PROGRAMY + KŮŽE'],
              ['02', 'Exteriér', '3 PROGRAMY'],
              ['03', 'Korekce laku', 'INDIVIDUÁLNĚ'],
              ['04', 'Extrémní znečištění', 'PROGRAM SPECIAL'],
            ]}
          />
          <div className="mg-prose" style={{ marginTop: 28, maxWidth: 820 }}>
            <p>
              Programy jdou od <strong>základního vysátí a otření plastů</strong> až po{' '}
              <strong>mokré čištění všech textilních částí</strong> s parním čištěním plastů a
              leštěním skel z obou stran. Kůži čistíme, ošetřujeme a balzamujeme zvlášť.
            </p>
            <p>
              Zvládneme i to, co většina myček odmítne —{' '}
              <strong>psí chlupy, skvrny od krve, barev, pryskyřice, žvýkačky</strong>. Tenhle
              program se cení podle stavu, protože předem nejde slíbit, že zmizí úplně všechno.
            </p>
          </div>
        </div>
      </section>

      <Postup data={postup} />

      {/* 4. TERMÍNY A SUŠENÍ — šedá */}
      <section className="mg-sec mg-sec--alt" id="terminy">
        <div className="mg-wrap" data-reveal="">
          <span className="mg-sec__label">TERMÍNY A SUŠENÍ</span>
          <h2 className="mg-sec__h2">Počítejte s tím, že auto u nás přespí</h2>
          <div className="mg-prose">
            <p>
              Při <strong>mokrém čištění textilních potahů (tepování) je doba sušení zhruba 24
              hodin</strong>. Není to nedostatek, je to fyzika — a je lepší to vědět dopředu než si
              přijít pro auto s vlhkými sedačkami.
            </p>
            <p>
              <strong>Korekce laku, rozleštění a keramická ochrana</strong> se necení podle tabulky.
              Vždycky jde o individuální kalkulaci a <strong>termín se domlouvá předem</strong>,
              protože takováhle práce zabere dílnu na několik dní.
            </p>
            <p>
              U ostatních programů se domluvíme podle rozsahu. Zavolejte a řekneme rovnou, kdy to
              vychází a jak dlouho budeme auto potřebovat.
            </p>
          </div>

          <ZastupneFotky popisky={['Fotka — interiér před a po', 'Fotka — leštění laku']} />

          <GalerieCta
            slug={SLUG}
            h="Rozdíl je nejlíp vidět na fotkách"
            t={
              <>
                Realizace z dílny — <strong style={{ color: '#fff' }}>před a po</strong>.
              </>
            }
          />
        </div>
      </section>

      <Faq polozky={FAQ} />

      {/* 6. CENÍK s balíčky — šedá; unikátní prvek stránky (plán §4) */}
      <section className="mg-sec mg-sec--alt" id="cenik">
        <div className="mg-wrap" data-reveal="">
          <span className="mg-sec__label">CENÍK</span>
          <h2 className="mg-sec__h2">Programy čištění</h2>

          <div className="mg-baliky" data-reveal-po="">
            {BALIKY.map((b) => (
              <div className={`mg-balik${b.top ? ' mg-balik--top' : ''}`} key={b.n}>
                {b.top && <span className="mg-balik__stitek">Doporučujeme</span>}
                <span className="mg-balik__n">{b.n}</span>
                <h3 className="mg-balik__h">{b.h}</h3>
                <p className="mg-balik__t">{b.t}</p>
                <div className="mg-balik__ceny">
                  {b.ceny.map(([kde, cena]) => (
                    <div className="mg-balik__radek" key={kde}>
                      <span className="mg-balik__kde">{kde}</span>
                      <span className="mg-balik__cena">{cena}</span>
                    </div>
                  ))}
                </div>
                <ul className="mg-balik__co">
                  {b.co.map((polozka) => (
                    <li key={polozka}>{polozka}</li>
                  ))}
                </ul>
                <div className="mg-balik__btn">
                  <a
                    className={`mg-btn ${b.top ? 'mg-btn--red' : 'mg-btn--dark'} mg-btn--md mg-btn--block`}
                    href={poptavkaUrl(SLUG)}
                  >
                    <span>Objednat</span>
                  </a>
                </div>
              </div>
            ))}
          </div>

          <p className="mg-price__note">
            Ceny jsou <strong>bez DPH</strong> a platí <strong>za jednotlivý program</strong> —
            interiér a exteriér se objednávají zvlášť. Chcete obojí? Řekněte nám to a celkovou cenu
            potvrdíme dopředu.
            {/* TODO-OBSAH: existuje zvýhodnění při objednání interiéru i exteriéru
                zároveň? Pokud ano, doplnit sem — je to silný argument. */}
          </p>

          <h3 className="mg-sec__h3" style={{ marginTop: 44 }}>
            Mimo balíčky
          </h3>
          <table className="mg-price">
            <caption>INDIVIDUÁLNÍ PRÁCE — BEZ DPH</caption>
            <thead>
              <tr>
                <th scope="col">Program</th>
                <th scope="col">Pro koho</th>
                <th scope="col">Cena</th>
              </tr>
            </thead>
            <tbody>
              {MIMO_BALICKY.map(([program, proKoho, cena]) => (
                <tr key={program}>
                  <td>{program}</td>
                  <td>{proKoho}</td>
                  <td className="mg-price__val mg-price__val--ask">{cena}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mg-price__note">
            U těchhle prací se termín domlouvá <strong>předem</strong> — zaberou dílnu na několik
            dní.
          </p>
        </div>
      </section>

      <CtaPoptavka
        slug={SLUG}
        h="Chcete auto jako nové?"
        t="Napište, co je potřeba vyčistit a jak je to zlé. Nejrychlejší je ale zavolat — jednáte přímo s majitelem, ne s call centrem."
      />

      <DalsiSluzby aktivni={SLUG} />
    </Stranka>
  );
}
