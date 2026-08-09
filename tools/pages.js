/* ============================================================
   Konfigurace stránek — JEDINÝ zdroj pravdy pro nav a patičku.
   Chceš změnit menu nebo patičku? Uprav partials.js / tenhle soubor
   a spusť:  node tools/build.js
   ============================================================ */

module.exports = {

  'index.html': {
    // homepage: nav/patička jsou uvnitř <div data-desktop> / <div data-mobile>,
    // takže na samotném <nav> žádná přepínací třída být nesmí
    navClass: '',
    navmClass: '',
    footerClass: '',
    footermClass: '',
    home: '',                 // odkazy v rámci homepage jsou jen kotvy
    shrinkNav: true,
    nav: [
      ['Služby',  '#sluzby-g'],
      ['Recenze', '#recenze-g'],
      ['O nás',   '#onas-g'],
      ['Galerie', '#galerie-g'],
      ['FAQ',     '#faq-g'],
      ['Kontakt', '#kontakt-g'],
      ['Poptávka','poptavka.html'],
    ],
    navm: [
      ['Služby',  '#sluzby-m'],
      ['Recenze', '#recenze-m'],
      ['O nás',   '#onas-m'],
      ['Galerie', '#galerie-m'],
      ['FAQ',     '#faq-m'],
      ['Kontakt', '#kontakt-m'],
      ['Poptávka','poptavka.html'],
    ],
  },

  'Antikoroze.dc.html': {
    navClass: ' mg-only-d',
    navmClass: ' mg-only-m',
    footerClass: ' mg-only-d',
    footermClass: ' mg-only-m',
    home: 'index.html',
    shrinkNav: true,
    /* pořadí kopíruje pořadí sekcí na stránce (CLAUDE.md §1.4) */
    nav: [
      ['← Všechny služby', 'index.html#sluzby-g', 'up'],
      ['Postup',     '#postup'],
      ['Naše práce', '#prace'],
      ['Časté otázky', '#faq'],
      ['Ceník',      '#cenik'],
      ['Poptávka',   'poptavka.html?sluzba=antikoroze#formular'],
    ],
    navm: [
      ['Postup',        '#postup'],
      ['Naše práce',    '#prace'],
      ['Časté otázky',  '#faq'],
      ['Ceník',         '#cenik'],
      ['Poptávka',      'poptavka.html?sluzba=antikoroze#formular'],
      ['Galerie',       'galerie.html'],
      ['← Všechny služby', 'index.html#sluzby-m', 'up'],
    ],
    /* sekce "jak to probíhá" — markup dělá tools/slides.js, tady jen obsah.
       Texty pocházejí z původní ruční verze stránky, obsahově se nemění. */
    postup: {
      kotva: 'postup',
      sekceClass: 'mg-sec--dark',
      label: 'POSTUP',
      h2: 'Jak to u nás probíhá',
      perex: 'Pět kroků, žádný z nich se nepřeskakuje. Nejdelší je příprava — a právě na ní je poznat rozdíl mezi prací a nástřikem přes špínu.',
      kroky: [
        { h: 'Prohlídka a domluva', zalozka: 'Prohlídka',
          t: 'Auto vyzvedneme na zvedáku a podíváme se, v jakém stavu podvozek reálně je. Řekneme rozsah, cenu a termín — bez toho nic neděláme.' },
        { h: 'Očištění podvozku', zalozka: 'Očištění',
          t: 'Tlaková voda, odmaštění, mechanické odstranění povrchové koroze. Podvozek musí být suchý a čistý, jinak vosk nedrží.' },
        { h: 'Zakrytí a příprava', zalozka: 'Příprava',
          t: 'Zalepíme brzdy, výfuk, senzory a všechno, kam vosk nepatří. Tahle část zabere nejvíc času a je na ní vidět, jestli se práce dělá pořádně.' },
        { h: 'Nástřik vosku a dutin', zalozka: 'Nástřik',
          t: 'Podvozek dostane vrstvu vosku, dutiny se plní sondou zevnitř — prahy, dveře, podélníky, nosníky.' },
        { h: 'Kontrola a předání', zalozka: 'Předání',
          t: 'Vosk necháme zatáhnout, auto zkontrolujeme a předáme s fotkami před a po. Fotky si necháváme i my — kvůli případné reklamaci.' },
      ],
    },
  },

  'galerie.html': {
    navClass: ' mg-only-d',
    navmClass: ' mg-only-m',
    footerClass: ' mg-only-d',
    footermClass: ' mg-only-m',
    home: 'index.html',
    shrinkNav: true,
    galerie: true,          // navíc se generují bloky GALERIE a FILTRY
    nav: [
      ['← Zpět na úvod', 'index.html', 'up'],
      ['Služby',  'index.html#sluzby-g'],
      ['O nás',   'index.html#onas-g'],
      ['Recenze', 'index.html#recenze-g'],
      ['Kontakt', 'index.html#kontakt-g'],
      ['Poptávka','poptavka.html'],
    ],
    navm: [
      ['Služby',  'index.html#sluzby-m'],
      ['O nás',   'index.html#onas-m'],
      ['Recenze', 'index.html#recenze-m'],
      ['Kontakt', 'index.html#kontakt-m'],
      ['Poptávka','poptavka.html'],
      ['← Zpět na úvod', 'index.html', 'up'],
    ],
  },

  'Preprava.dc.html': {
    navClass: ' mg-only-d',
    navmClass: ' mg-only-m',
    footerClass: ' mg-only-d',
    footermClass: ' mg-only-m',
    home: 'index.html',
    shrinkNav: true,
    /* pořadí odpovídá pořadí sekcí na stránce: napřed co a jak umíme,
       cena až nakonec vedle poptávky */
    nav: [
      ['← Všechny služby', 'index.html#sluzby-g', 'up'],
      ['Jak to probíhá','#postup'],
      ['Pojištění',     '#pojisteni'],
      ['Časté otázky',  '#faq'],
      ['Kalkulačka',    '#kalkulacka'],
      // #formular = rovnou na formulář, ne na začátek stránky
      ['Poptávka',      'poptavka.html?sluzba=preprava-vozidel#formular'],
    ],
    navm: [
      ['Jak to probíhá', '#postup'],
      ['Pojištění',      '#pojisteni'],
      ['Časté otázky',   '#faq'],
      ['Spočítat cenu',  '#kalkulacka'],
      ['Poptávka',       'poptavka.html?sluzba=preprava-vozidel#formular'],
      ['Galerie',        'galerie.html'],
      ['← Všechny služby', 'index.html#sluzby-m', 'up'],
    ],
    /* sekce "jak to probíhá" — markup generuje tools/slides.js,
       tady se udržuje jenom obsah */
    postup: {
      kotva: 'postup',
      sekceClass: 'mg-sec--dark',
      label: 'JAK TO PROBÍHÁ',
      h2: 'Od telefonu po předání',
      kroky: [
        { h: 'Ozvete se', zalozka: 'Poptávka',
          t: 'Zavoláte nebo pošlete poptávku. Potřebujeme vědět, co se veze, odkud, kam a v jakém je to stavu.' },
        { h: 'Potvrdíme cenu a termín', zalozka: 'Cena a termín',
          t: 'Podle trasy a typu přepravníku dostanete konkrétní částku. Až tehdy je nabídka závazná — kalkulačka na webu je jen orientační.' },
        { h: 'Naložíme', zalozka: 'Nakládka',
          t: 'Nepojízdné vozidlo natáhneme navijákem. Vůz na přepravníku upevníme a zdokumentujeme jeho stav při nakládce.' },
        { h: 'Předáme', zalozka: 'Předání',
          t: 'Vozidlo předáme na dohodnutém místě. Průběh vám hlásíme cestou — nemusíte volat, kde jsme.' },
      ],
    },
  },

  /* Podstránka Pneuservis se 2026-08-09 smazala — udělá se znovu od začátku.
     Až vznikne, přidej ji sem zpátky (a do tools/gallery.js → SLUZBA_URL).
     Ověřený ceník pneuservisu zůstává v matlgroup-web-plan.md §24.5,
     původní verze stránky je v historii: git show 5f64a59:web/Pneuservis.dc.html */

  'poptavka.html': {
    navClass: ' mg-only-d',
    navmClass: ' mg-only-m',
    footerClass: ' mg-only-d',
    footermClass: ' mg-only-m',
    home: 'index.html',
    shrinkNav: true,
    nav: [
      ['← Všechny služby', 'index.html#sluzby-g', 'up'],
      ['Galerie',         'galerie.html'],
      ['Formulář',        '#formular'],
      ['Kde nás najdete', '#kde-nas-najdete'],
    ],
    navm: [
      ['Poptávkový formulář', '#formular'],
      ['Kde nás najdete',     '#kde-nas-najdete'],
      ['Galerie',             'galerie.html'],
      ['← Všechny služby', 'index.html#sluzby-m', 'up'],
    ],
  },

  /* Právní stránky. Mají značky MG:*, ale dřív v téhle konfiguraci chyběly,
     takže se jim patička nikdy nepřegenerovala a zůstávala pozadu. */
  'ochrana-osobnich-udaju.html': {
    navClass: '', navmClass: '', footerClass: '', footermClass: '',
    home: 'index.html',
    shrinkNav: true,
    nav:  [['← Zpět na úvod', 'index.html', 'up']],
    navm: [['← Zpět na úvod', 'index.html', 'up']],
  },

  'zasady-cookies.html': {
    navClass: '', navmClass: '', footerClass: '', footermClass: '',
    home: 'index.html',
    shrinkNav: true,
    nav:  [['← Zpět na úvod', 'index.html', 'up']],
    navm: [['← Zpět na úvod', 'index.html', 'up']],
  },

};
