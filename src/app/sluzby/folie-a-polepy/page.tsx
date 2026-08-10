import type { Metadata } from 'next';
import Stranka, { navSluzby } from '@/components/Stranka';
import Postup, { DalsiSluzby, type PostupData } from '@/components/Postup';
import ZastupneFotky from '@/components/Placeholder';
import { Hero, Dlazdice, GalerieCta, Faq, CtaPoptavka, CenikNaDotaz } from '@/components/Sekce';
import { poptavkaUrl } from '@/lib/sluzby';

/* Přeneseno z web/Folie.dc.html.

   POZOR NA OBSAH: fólie a polepy jsou nová služba, pro kterou podle plánu §25
   neexistuje žádný obsah, fotky ani ceník. Text vychází ze schváleného popisku
   na homepage, zbytek nese TODO-OBSAH.

   TODO-MIGRACE: unikátním prvkem téhle stránky má být vizualizér polepu
   (plán §4 a §8). Zatím ho nemá — je to samostatná funkce fáze 2. */

export const metadata: Metadata = {
  title: 'Fólie a polepy vozidel Brno — reklamní polepy i ochrana laku',
  description:
    'Reklamní polepy firemních vozů i ochranné fólie na lak. Od návrhu po aplikaci — celý proces zaštítíme. Rajhradice u Brna.',
  alternates: { canonical: '/sluzby/folie-a-polepy' },
};

const SLUG = 'folie-a-polepy';

const postup: PostupData = {
  kotva: 'postup',
  sekceClass: 'mg-sec--dark',
  label: 'JAK TO PROBÍHÁ',
  h2: 'Od návrhu po aplikaci',
  perex:
    'Celý proces zaštítíme od A do Z — nemusíte obíhat grafika, tiskárnu a aplikátora zvlášť.',
  kroky: [
    {
      h: 'Řeknete, co potřebujete',
      zalozka: 'Zadání',
      t: 'Reklamní polep na firemní vozy, změna barvy, nebo ochranná fólie na lak? Podle toho se liší materiál i příprava.',
    },
    {
      h: 'Návrh',
      zalozka: 'Návrh',
      t: 'Připravíme grafický návrh na konkrétní model vozu, ať je předem vidět, jak to bude vypadat — ne až po nalepení.',
    },
    {
      h: 'Schválení a tisk',
      zalozka: 'Schválení',
      t: 'Návrh spolu doladíme. Teprve po vašem odsouhlasení se tiskne a řeže — dokud návrh neschválíte, nic se nevyrábí.',
    },
    {
      h: 'Aplikace',
      zalozka: 'Aplikace',
      t: 'Lak se před lepením musí umýt a odmastit, jinak fólie nedrží. Aplikace probíhá v dílně, ne venku na parkovišti.',
    },
    {
      h: 'Předání',
      zalozka: 'Předání',
      t: 'Vůz předáme s fotkami hotové práce a řekneme, jak se o fólii starat, aby vydržela — hlavně čím a jak vůz mýt.',
    },
  ],
};

/* TODO-OBSAH: CELÉ FAQ čeká na potvrzení od klienta (plán §25). */
const FAQ: [string, React.ReactNode][] = [
  [
    'Musím mít hotový grafický návrh?',
    'Nemusíte, návrh připravíme. Stačí logo, barvy a představa, co má být na autě vidět — třeba telefon a web, nebo jen decentní znak na dveřích.',
  ],
  [
    'Jak dlouho polep vydrží?',
    /* TODO-OBSAH: doplnit reálnou životnost podle používaných materiálů a záruční podmínky */
    'Záleží na materiálu a na tom, jak se o vůz staráte. Konkrétní životnost řekneme u vybraného materiálu, až budeme znát zadání.',
  ],
  [
    'Půjde fólie sundat bez poškození laku?',
    /* TODO-OBSAH: potvrdit — u starých a odbytých laků to nemusí platit */
    'Řekneme dopředu, co se dá čekat u vašeho konkrétního vozu. U původního laku v dobrém stavu to bývá bez problému, u přelakovaných dílů je potřeba opatrnost.',
  ],
  [
    'Jak mám polepené auto mýt?',
    /* TODO-OBSAH: potvrdit doporučení podle materiálu */
    'Při předání vám řekneme, čím a jak vůz mýt, aby fólie vydržela. Obecně platí, že kartáčová myčka polepu nesvědčí.',
  ],
  [
    'Kolik to bude stát?',
    'Cena závisí na velikosti vozu, rozsahu polepu a zvoleném materiálu — jinak vyjde nápis na dveře a jinak celoplošná změna barvy. Řekněte nám zadání a spočítáme to předem.',
  ],
];

export default function Folie() {
  const nav = navSluzby(SLUG, [
    ['Jak to probíhá', 'postup'],
    ['Návrh na míru', 'navrh'],
    ['Časté otázky', 'faq'],
    ['Ceník', 'cenik'],
  ]);

  return (
    <Stranka odkazy={nav.odkazy} odkazyMobil={nav.odkazyMobil}>
      <Hero
        cislo="04"
        nazev="Fólie a polepy"
        h1={
          <>
            Fólie
            <br />a polepy
          </>
        }
        lead="Reklamní polepy i ochrana laku na míru. Od návrhu po aplikaci zaštítíme celý proces — nemusíte obíhat grafika, tiskárnu a aplikátora zvlášť."
        primarni={{ text: 'Chci návrh', href: poptavkaUrl(SLUG) }}
      />

      {/* 2. CO UMÍME — bílá */}
      <section className="mg-sec">
        <div className="mg-wrap" data-reveal="">
          <span className="mg-sec__label">CO UMÍME</span>
          <h2 className="mg-sec__h2" style={{ marginBottom: 26 }}>
            Polepy i ochrana laku
          </h2>
          <Dlazdice
            polozky={[
              ['01', 'Reklamní polepy', 'FIREMNÍ VOZY'],
              ['02', 'Grafický návrh', 'NA KONKRÉTNÍ MODEL'],
              ['03', 'Ochrana laku', 'FÓLIE NA MÍRU'],
              ['04', 'Aplikace v dílně', 'NE NA PARKOVIŠTI'],
            ]}
          />
          <div className="mg-prose" style={{ marginTop: 28, maxWidth: 820 }}>
            <p>
              Zvládneme <strong>reklamní polep firemních vozů</strong> i{' '}
              <strong>ochrannou fólii na lak</strong>. Rozdíl je zásadní: polep má být vidět,
              ochranná fólie naopak vidět nemá být vůbec — a podle toho se liší materiál i příprava.
            </p>
            <p>
              Celý proces zaštítíme <strong>od A do Z</strong>. Návrh připravíme na konkrétní model
              vozu, takže je předem vidět, jak to bude vypadat — ne až po nalepení.
            </p>
            {/* TODO-OBSAH: konkrétní typy fólií a značky materiálů (u antikoroze
                máme DINITROL a Dekalin, tady chybí ekvivalent). Doplnit i to,
                jestli se dělá jen polep vozidel, nebo i výloh a reklamních ploch. */}
          </div>
        </div>
      </section>

      <Postup data={postup} />

      {/* 4. NÁVRH NA MÍRU — šedá */}
      <section className="mg-sec mg-sec--alt" id="navrh">
        <div className="mg-wrap" data-reveal="">
          <span className="mg-sec__label">NÁVRH NA MÍRU</span>
          <h2 className="mg-sec__h2">Uvidíte to dřív, než se cokoli nalepí</h2>
          <div className="mg-prose">
            <p>
              Grafický návrh děláme <strong>na konkrétní model vozu</strong>, ne na obecnou
              siluetu. U dodávky totiž záleží na tom, kde jsou dveře, prolisy a madla — a text,
              který na obrázku vypadá skvěle, se v praxi může lámat přes hranu.
            </p>
            <p>
              <strong>Dokud návrh neschválíte, nic se netiskne ani neřeže.</strong> Změna v grafice
              je zadarmo, přelepení hotového vozu není.
            </p>
            <p>
              Před aplikací se lak musí umýt a odmastit — jinak fólie nedrží. Lepíme{' '}
              <strong>v dílně</strong>, ne venku: prach a vlhkost pod fólií jsou hlavní důvod, proč
              se polepy po pár měsících odlepují.
            </p>
            {/* TODO-OBSAH: životnost fólií, záruka a možnost sundání bez poškození
                laku — tři nejčastější otázky, na které zatím nemáme ověřenou odpověď. */}
          </div>

          <ZastupneFotky popisky={['Fotka — polepený firemní vůz', 'Fotka — aplikace fólie']} />

          <GalerieCta
            slug={SLUG}
            h="Podívejte se na hotové polepy"
            t={
              <>
                Realizace z dílny — <strong style={{ color: '#fff' }}>fotky hotové práce</strong>.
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
          t: 'U polepů se cena řídí plochou, tvarem vozu a materiálem, takže tabulka by stejně platila jen pro jeden konkrétní případ. Pošlete zadání a dostanete cenu na váš vůz — před tím, než začneme cokoli vyrábět.',
        }}
        caption="ROZSAH PRACÍ — ZÁVAZNOU CENU DOSTANETE PO ZADÁNÍ"
        hlavicka={['Rozsah', 'Typ vozu', 'Cena']}
        radky={[
          ['Reklamní polep — částečný', 'osobní vůz', 'na dotaz', 'ask'],
          ['Reklamní polep — částečný', 'dodávka', 'na dotaz', 'ask'],
          ['Celoplošný polep', 'dle velikosti vozu', 'na dotaz', 'ask'],
          ['Ochranná fólie na lak', 'dle rozsahu', 'na dotaz', 'ask'],
          ['Grafický návrh', 'na konkrétní model', 'na dotaz', 'ask'],
        ]}
        poznamka={
          <>
            Ceny uvádíme <strong>bez DPH</strong>. Dokud návrh neschválíte, nic se netiskne — a nic
            neplatíte.
          </>
        }
      />

      <CtaPoptavka
        slug={SLUG}
        h="Máte firemní vozy?"
        t="Napište, kolik jich je a co má být na autě vidět. Připravíme návrh. Nejrychlejší je ale zavolat — jednáte přímo s majitelem."
      />

      <DalsiSluzby aktivni={SLUG} />
    </Stranka>
  );
}
