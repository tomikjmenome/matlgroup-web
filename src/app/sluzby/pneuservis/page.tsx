import type { Metadata } from 'next';
import Stranka, { navSluzby } from '@/components/Stranka';
import Postup, { DalsiSluzby, type PostupData } from '@/components/Postup';
import ZastupneFotky from '@/components/Placeholder';
import { Faq } from '@/components/Sekce';
import { FIRMA, poptavkaUrl } from '@/lib/sluzby';

/* Přeneseno z web/Pneuservis.dc.html.
   Ceník i technické detaily jsou ověřené — matlgroup-web-plan.md §24.5.
   Pořadí sekcí a střídání pozadí drží vzor z CLAUDE.md §1.4. */

export const metadata: Metadata = {
  title: 'Pneuservis Rajhradice u Brna — přezutí, vyvážení, uskladnění',
  description:
    'Pneuservis v Rajhradicích u Brna. Přezutí a vyvážení od 250 Kč za kolo, opravy defektů, mytí a impregnace i uskladnění pneumatik přes sezónu.',
  alternates: { canonical: '/sluzby/pneuservis' },
};

const SLUG = 'pneuservis';

const postup: PostupData = {
  kotva: 'postup',
  sekceClass: 'mg-sec--dark',
  label: 'JAK TO PROBÍHÁ',
  h2: 'Přezutí bez čekání ve frontě',
  perex:
    'Jezdí se na objednání, ne na pořadník. U čekání dostanete kávu a zázemí s toaletou je samozřejmost.',
  kroky: [
    {
      h: 'Objednáte se',
      zalozka: 'Objednání',
      t: 'Zavoláte a domluvíme čas. V sezoně se termíny plní rychle, takže čím dřív, tím líp.',
    },
    {
      h: 'Demontáž a kontrola',
      zalozka: 'Kontrola',
      t: 'Kola sundáme a zkontrolujeme hloubku dezénu, opotřebení a stav ventilu. Když je pneumatika na hraně, řekneme to dřív, než ji nazujeme zpátky.',
    },
    {
      h: 'Přezutí a vyvážení',
      zalozka: 'Přezutí',
      t: 'Zouváme komfortní zouvačkou s pomocným ramenem, takže disk zůstane bez šrámů. Součástí přezutí jednoho kola je ventil a závaží 30 g.',
    },
    {
      h: 'Montáž a dotažení',
      zalozka: 'Montáž',
      t: 'Kola nasadíme zpět a dotáhneme. Sundané pneumatiky můžeme rovnou umýt a naimpregnovat.',
    },
    {
      h: 'Uskladnění nebo předání',
      zalozka: 'Předání',
      t: 'Buď si sadu odvezete, nebo ji necháte u nás — omytou, dohuštěnou a uloženou ve stálé teplotě mimo dosah slunce.',
    },
  ],
};

/* Ceník §24.5 — ceny za jedno kolo, bez DPH */
const PREZUTI = [
  ['Ocelové disky', '70 Kč', '90 Kč', '90 Kč', '250 Kč'],
  ['Alu 15–16"', '80 Kč', '100 Kč', '100 Kč', '280 Kč'],
  ['Alu 17–18"', '90 Kč', '110 Kč', '110 Kč', '310 Kč'],
  ['Alu 19–21"', '110 Kč', '130 Kč', '120 Kč', '360 Kč'],
  ['Alu 22–24"', '130 Kč', '150 Kč', '130 Kč', '410 Kč'],
  ['SUV do 18"', '110 Kč', '130 Kč', '120 Kč', '360 Kč'],
  ['SUV od 19"', '130 Kč', '185 Kč', '150 Kč', '465 Kč'],
  ['Dodávky do 3,5 t', '90 Kč', '130 Kč', '110 Kč', '330 Kč'],
];

const OPRAVY: [string, string][] = [
  ['Oprava defektu bezdušové pneu', '140–240 Kč'],
  ['Opravný hříbek 6/8/10 mm', '135–230 Kč'],
  ['Univerzální záplata', '250–450 Kč'],
  ['Nalepovací závaží pozink', '2 Kč/g'],
  ['Nalepovací závaží barevné', '3 Kč/g'],
  ['Naklepávací závaží', '1,50 Kč/g'],
  ['TPMS snímač tlaku', '600 Kč'],
];

const PRIPLATKY: [string, string, string][] = [
  ['Mytí', '1 000 Kč', '2 000 Kč'],
  ['Impregnace', '500 Kč', '500 Kč'],
  ['Uskladnění sada / sezóna', '2 000 Kč', 'od 2 000 Kč'],
];

const FAQ: [string, React.ReactNode][] = [
  [
    'Co je v ceně přezutí jednoho kola?',
    'Demontáž a montáž, vyvážení, jeden nový ventil a dvě závaží po 30 gramech. U kompletního servisu jednoho kola je to částka v posledním sloupci ceníku — nic dalšího se k ní nepřičítá.',
  ],
  [
    'Můžu přijet s vlastními pneumatikami?',
    'Můžete. Počítejte s manipulačním poplatkem 100 Kč za kus. Když pneumatiky dodáváme my, likvidaci starých máte zdarma.',
  ],
  [
    'Jde opravit defekt, nebo se musí kupovat nová?',
    'Záleží, kde a jak velké poškození je. Běžný defekt bezdušové pneumatiky opravíme za 140–240 Kč, na větší díry máme opravné hříbky a univerzální záplaty. Když je poškození v boku pneumatiky, opravovat se nesmí — a řekneme to rovnou.',
  ],
  [
    'Poškodíte mi alu disky?',
    'Proto zouváme komfortní zouvačkou s pomocným ramenem — disk se při zouvání neopírá o patku, jak to dělají starší stroje. U leštěných a lakovaných disků na to dáváme extra pozor.',
  ],
  [
    'Máte snímače tlaku TPMS?',
    'Ano, snímač tlaku vyjde na 600 Kč. Jestli má vaše auto TPMS, řekněte to při objednání — ať máme snímač připravený a nemusíte jezdit dvakrát.',
  ],
  [
    'Jak dlouho se čeká?',
    /* TODO-OBSAH: potvrdit reálné termíny v sezoně a jestli se dělá bez objednání */
    'Jezdí se na objednání, ne na pořadník, takže se nestojí ve frontě. V sezoně se termíny plní rychle — zavolejte a řekneme, kdy to reálně vychází. U čekání dostanete kávu a zázemí s toaletou je samozřejmost.',
  ],
];

export default function Pneuservis() {
  const nav = navSluzby(SLUG, [
    ['Jak to probíhá', 'postup'],
    ['Uskladnění', 'uskladneni'],
    ['Časté otázky', 'faq'],
    ['Ceník', 'cenik'],
  ]);

  return (
    <Stranka odkazy={nav.odkazy} odkazyMobil={nav.odkazyMobil}>
      {/* 1. HERO — tmavé */}
      <header className="mg-phero">
        <div className="mg-tex" />
        <div className="mg-phero__accent" />
        <div className="mg-phero__in mg-wrap">
          <nav className="mg-crumbs" aria-label="Drobečková navigace" style={{ marginBottom: 20 }}>
            <a href="/">Úvod</a>
            <span>›</span>
            <a href="/#sluzby-g">Služby</a>
            <span>›</span>
            <span style={{ color: '#fff' }}>Pneuservis</span>
          </nav>
          <span className="mg-phero__kicker" data-heroline="">
            SLUŽBA 06
          </span>
          <h1 className="mg-phero__h1" data-heroline="">
            Pneuservis
          </h1>
          <p className="mg-phero__lead" data-heroline="">
            Přezutí, vyvážení, opravy defektů i uskladnění přes sezónu. Jezdí se na objednání — a
            než bude hotovo, usadíme vás ke kávě.
          </p>
          <div className="mg-phero__cta" data-heroline="">
            <a className="mg-btn mg-btn--red mg-btn--lg" href="#cenik">
              <span>Prohlédnout ceník</span>
            </a>
            <a className="mg-btn mg-btn--ghost mg-btn--lg" href={FIRMA.telHref}>
              <span>Zavolat {FIRMA.telText}</span>
            </a>
          </div>
        </div>
      </header>

      {/* 2. CO ZVLÁDNEME — bílá (hero je tmavý, §1.3) */}
      <section className="mg-sec">
        <div className="mg-wrap" data-reveal="">
          <span className="mg-sec__label">CO U NÁS ZVLÁDNETE</span>
          <h2 className="mg-sec__h2" style={{ marginBottom: 26 }}>
            Kola od začátku do konce
          </h2>
          <div className="mg-more mg-more--4" data-reveal-po="">
            {[
              ['01', 'Přezutí a vyvážení', 'OCEL · ALU 15–24"'],
              ['02', 'Opravy defektů', 'HŘÍBEK · ZÁPLATA'],
              ['03', 'Mytí a impregnace', 'KOLA I DISKY'],
              ['04', 'Uskladnění', 'SADA NA SEZÓNU'],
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
              Zvládneme osobní vozy, SUV i <strong>dodávky do 3,5 tuny</strong> — od ocelových
              disků po alu kola do 24 palců. Součástí přezutí jednoho kola je{' '}
              <strong>ventil a závaží 30 g</strong>, takže se vám na faktuře neobjeví položky, o
              kterých jste nevěděli.
            </p>
            <p>
              Vybavení: hydraulický zvedák, pneumatický utahovák, komfortní zouvačka s pomocným
              ramenem, komfortní vyvažovačka a tlakové dělo. Zouvačka s ramenem je důvod, proč od
              nás odjedou alu disky bez šrámů.
            </p>
          </div>
        </div>
      </section>

      {/* 3. JAK TO PROBÍHÁ — tmavá */}
      <Postup data={postup} />

      {/* 4. USKLADNĚNÍ — šedá */}
      <section className="mg-sec mg-sec--alt" id="uskladneni">
        <div className="mg-wrap" data-reveal="">
          <span className="mg-sec__label">USKLADNĚNÍ PNEUMATIK</span>
          <h2 className="mg-sec__h2">Sada u nás přečká sezónu líp než na balkoně</h2>
          <div className="mg-prose">
            <p>
              Než sadu uložíme, <strong>pečlivě omyjeme pneumatiku i disk</strong>, dohustíme ji a
              projdeme kompletní kontrolou — hloubka dezénu, opotřebení a stav ventilu. Díky tomu
              na jaře víte, jestli má smysl pneumatiky ještě nazouvat, nebo je čas na nové.
            </p>
            <p>
              Skladujeme <strong>ve stálé teplotě a mimo dosah slunečního záření</strong>. To je
              celý rozdíl mezi pneumatikou, která vydrží svoje roky, a pneumatikou, které vyschne
              směs v garáži u okna.
            </p>
            <p>
              Při dodání nové pneumatiky pneuservisem je <strong>likvidace staré zdarma</strong>. U
              pneumatik, které si přivezete vlastní, je manipulační poplatek 100 Kč za kus.
            </p>
          </div>

          <ZastupneFotky popisky={['Fotka — zouvačka a vyvažovačka', 'Fotka — sklad pneumatik']} />

          <a className="g-cta" href="/galerie?sluzba=pneuservis" style={{ marginTop: 26 }}>
            <span className="g-cta__bg">
              <span className="g-cta__accent" />
              <span className="g-cta__tex" />
            </span>
            <span style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <span
                style={{
                  font: "italic 900 34px/0.95 'Barlow Condensed',sans-serif",
                  textTransform: 'uppercase',
                  color: '#fff',
                }}
              >
                Podívejte se na naši práci
              </span>
              <span style={{ font: "400 16.5px 'Barlow',sans-serif", color: '#9a9da1' }}>
                Realizace z dílny — <strong style={{ color: '#fff' }}>fotky před a po</strong>.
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

      {/* 5. FAQ — bílá.
          TODO-OBSAH: znění odpovědí potvrdí klient. Fakta pocházejí
          z ověřeného ceníku (plán §24.5), formulace jsou naše. */}
      <Faq polozky={FAQ} />

      {/* 6. CENÍK — šedá; cena až za tím, co umíme (§1.4) */}
      <section className="mg-sec mg-sec--alt" id="cenik">
        <div className="mg-wrap" data-reveal="">
          <span className="mg-sec__label">CENÍK</span>
          <h2 className="mg-sec__h2">Ceny přezutí a servisu</h2>

          <p className="mg-price-hint">Tabulku posunete prstem do strany →</p>
          <div className="mg-price-scroll">
            <table className="mg-price">
              <caption>PŘEZUTÍ A VYVÁŽENÍ — CENY ZA JEDNO KOLO, BEZ DPH</caption>
              <thead>
                <tr>
                  <th scope="col">Kategorie</th>
                  <th scope="col">Dem./mont. na osu</th>
                  <th scope="col">Dem./mont. na disk</th>
                  <th scope="col">Vyvážení</th>
                  <th scope="col">Kompletní servis</th>
                </tr>
              </thead>
              <tbody>
                {PREZUTI.map(([kat, osa, disk, vyv, komplet]) => (
                  <tr key={kat}>
                    <td>{kat}</td>
                    <td>{osa}</td>
                    <td>{disk}</td>
                    <td>{vyv}</td>
                    <td className="mg-price__val">{komplet}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mg-price__note">
            Součástí přezutí jednoho kola je <strong>1× ventil a 2× závaží 30 g</strong>. Při
            dodání nové pneumatiky pneuservisem je likvidace staré zdarma; u vlastních pneumatik
            zákazníka je manipulační poplatek <strong>100 Kč/ks</strong>.
          </p>

          <div className="mg-price-duo" style={{ marginTop: 38 }}>
            <div>
              <table className="mg-price">
                <caption>OPRAVY A MATERIÁL — BEZ DPH</caption>
                <thead>
                  <tr>
                    <th scope="col">Položka</th>
                    <th scope="col">Cena</th>
                  </tr>
                </thead>
                <tbody>
                  {OPRAVY.map(([polozka, cena]) => (
                    <tr key={polozka}>
                      <td>{polozka}</td>
                      <td className="mg-price__val">{cena}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div>
              <table className="mg-price">
                <caption>PŘÍPLATKOVÉ SLUŽBY — BEZ DPH</caption>
                <thead>
                  <tr>
                    <th scope="col">Služba</th>
                    <th scope="col">Ocel + pneu</th>
                    <th scope="col">Alu + pneu</th>
                  </tr>
                </thead>
                <tbody>
                  {PRIPLATKY.map(([sluzba, ocel, alu]) => (
                    <tr key={sluzba}>
                      <td>{sluzba}</td>
                      <td>{ocel}</td>
                      <td className="mg-price__val">{alu}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mg-price__note">
                Pytel na kolo: do 16" 20 Kč/ks · do 20" 30 Kč/ks · do 24" 40 Kč/ks
              </p>
            </div>
          </div>

          <div style={{ marginTop: 26, display: 'flex', flexWrap: 'wrap', gap: 14 }}>
            <a className="mg-btn mg-btn--dark mg-btn--md" href={poptavkaUrl(SLUG)}>
              <span>Objednat termín</span>
            </a>
          </div>
        </div>
      </section>

      {/* 7. CTA — tmavé */}
      <section className="mg-cta" id="poptavka">
        <div className="mg-cta__accent" />
        <div className="mg-cta__tex" />
        <div className="mg-cta__in mg-wrap">
          <div>
            <h2 className="mg-cta__h">Přezouváte?</h2>
            <p className="mg-cta__t">
              Řekněte nám rozměr kol a jestli máte TPMS — připravíme si materiál dopředu.
              Nejrychlejší je zavolat, jednáte přímo s majitelem.
            </p>
          </div>
          <div className="mg-cta__btns">
            <a className="mg-btn mg-btn--red mg-btn--lg" href={poptavkaUrl(SLUG)}>
              <span>Objednat termín</span>
            </a>
            <a className="mg-btn mg-btn--ghost mg-btn--lg" href={FIRMA.telHref}>
              <span>Zavolat {FIRMA.telText}</span>
            </a>
          </div>
        </div>
      </section>

      {/* 8. DALŠÍ SLUŽBY — světlá, odděluje tmavé CTA od tmavé patičky */}
      <DalsiSluzby aktivni={SLUG} />
    </Stranka>
  );
}
