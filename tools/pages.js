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

  /* Podstránka Antikoroze se 2026-08-09 smazala — udělá se znovu od začátku.
     Až vznikne, přidej ji sem zpátky (a do tools/gallery.js → SLUZBA_URL). */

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
      ['Kalkulačka',    '#kalkulacka'],
      // #formular = rovnou na formulář, ne na začátek stránky
      ['Poptávka',      'poptavka.html?sluzba=preprava-vozidel#formular'],
    ],
    navm: [
      ['Jak to probíhá', '#postup'],
      ['Pojištění',      '#pojisteni'],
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

  'Pneuservis.dc.html': {
    navClass: ' mg-only-d',
    navmClass: ' mg-only-m',
    footerClass: ' mg-only-d',
    footermClass: ' mg-only-m',
    home: 'index.html',
    shrinkNav: true,
    nav: [
      ['← Všechny služby', 'index.html#sluzby-g', 'up'],
      ['Uskladnění', '#uskladneni'],
      ['Ceník',      '#cenik'],
      ['Termín',     '#termin'],
      ['Poptávka',   'poptavka.html?sluzba=pneuservis'],
    ],
    navm: [
      ['Uskladnění',    '#uskladneni'],
      ['Ceník',         '#cenik'],
      ['Objednání termínu', '#termin'],
      ['Poptávka',      'poptavka.html?sluzba=pneuservis'],
      ['Galerie',       'galerie.html'],
      ['← Všechny služby', 'index.html#sluzby-m', 'up'],
    ],
  },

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
