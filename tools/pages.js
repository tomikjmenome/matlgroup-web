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
    sluzba: 'antikoroze',     // označí položku v bloku „další služby"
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
    sluzba: 'preprava-vozidel',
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

  /* ---- 02 · Nákup a prodej ----
     POZOR NA OBSAH: plán §25 výslovně píše, že pro tuhle službu nikde
     neexistuje text ani ceník. Všechno níž vychází jen ze schváleného
     popisku na homepage („Najdeme vám auto a prověříme ho. Zařídíme
     nejlepší pojištění včetně GAP. Prodáváme také čtyřkolky.").
     Kroky postupu proto nesou TODO-OBSAH — potvrdí je klient. */
  'NakupProdej.dc.html': {
    navClass: ' mg-only-d',
    navmClass: ' mg-only-m',
    footerClass: ' mg-only-d',
    footermClass: ' mg-only-m',
    home: 'index.html',
    shrinkNav: true,
    sluzba: 'nakup-a-prodej',
    nav: [
      ['← Všechny služby', 'index.html#sluzby-g', 'up'],
      ['Jak to probíhá', '#postup'],
      ['Pojištění a GAP', '#pojisteni'],
      ['Časté otázky',   '#faq'],
      ['Ceník',          '#cenik'],
      ['Poptávka',       'poptavka.html?sluzba=nakup-a-prodej#formular'],
    ],
    navm: [
      ['Jak to probíhá',  '#postup'],
      ['Pojištění a GAP', '#pojisteni'],
      ['Časté otázky',    '#faq'],
      ['Ceník',           '#cenik'],
      ['Poptávka',        'poptavka.html?sluzba=nakup-a-prodej#formular'],
      ['Galerie',         'galerie.html'],
      ['← Všechny služby', 'index.html#sluzby-m', 'up'],
    ],
    postup: {
      kotva: 'postup',
      sekceClass: 'mg-sec--dark',
      label: 'JAK TO PROBÍHÁ',
      h2: 'Od zadání po klíče',
      perex: 'Nekupujete auto od nás, kupujete ho s námi — a to je rozdíl. Řekneme i to, když se vůz koupit nevyplatí.',
      kroky: [
        { h: 'Řeknete, co hledáte', zalozka: 'Zadání',
          t: 'Značka, rozpočet, na co budete auto používat. Čím konkrétnější zadání, tím rychleji se dá hledat — a tím míň prohlídek zbytečně objedete.' },
        { h: 'Najdeme vůz', zalozka: 'Výběr',
          t: 'Vyhledáme vozy, které zadání odpovídají, a rovnou vyřadíme ty, které mají v historii něco, co se nám nelíbí.' },
        { h: 'Prověříme ho', zalozka: 'Prověření',
          t: 'Vůz projdeme technicky — od stavu podvozku, který umíme posoudit líp než kdokoli, kdo antikorozi nedělá, po historii vozidla.' },
        { h: 'Pojištění a předání', zalozka: 'Předání',
          t: 'Zařídíme pojištění včetně GAP a předáme vůz. Když ho budete chtít rovnou ošetřit proti korozi, uděláme to u nás v dílně.' },
      ],
    },
  },

  /* ---- 03 · Čištění a detailing ----
     Obsah stojí na ověřených cenících z matlgroup-web-plan.md §24.6 a §24.7. */
  'Cisteni.dc.html': {
    navClass: ' mg-only-d',
    navmClass: ' mg-only-m',
    footerClass: ' mg-only-d',
    footermClass: ' mg-only-m',
    home: 'index.html',
    shrinkNav: true,
    sluzba: 'cisteni-a-detailing',
    nav: [
      ['← Všechny služby', 'index.html#sluzby-g', 'up'],
      ['Jak to probíhá', '#postup'],
      ['Termíny a sušení', '#terminy'],
      ['Časté otázky',   '#faq'],
      ['Ceník',          '#cenik'],
      ['Poptávka',       'poptavka.html?sluzba=cisteni-a-detailing#formular'],
    ],
    navm: [
      ['Jak to probíhá',   '#postup'],
      ['Termíny a sušení', '#terminy'],
      ['Časté otázky',     '#faq'],
      ['Ceník',            '#cenik'],
      ['Poptávka',         'poptavka.html?sluzba=cisteni-a-detailing#formular'],
      ['Galerie',          'galerie.html'],
      ['← Všechny služby', 'index.html#sluzby-m', 'up'],
    ],
    postup: {
      kotva: 'postup',
      sekceClass: 'mg-sec--dark',
      label: 'JAK TO PROBÍHÁ',
      h2: 'Od prohlídky po předání',
      perex: 'Program vybíráme podle toho, v jakém stavu auto reálně je — ne podle toho, co se nejlíp prodává.',
      kroky: [
        { h: 'Prohlídka a výběr programu', zalozka: 'Prohlídka',
          t: 'Podíváme se na vůz a doporučíme program. U nadprůměrného znečištění — psí chlupy, skvrny, pryskyřice — řekneme rovnou, co se dá reálně zachránit.' },
        { h: 'Exteriér', zalozka: 'Exteriér',
          t: 'Tlakové předmytí, ruční mytí aktivní pěnou, oplach a vysušení. U vyšších programů i kola, podběhy, víčko nádrže a mezidveřní prostor.' },
        { h: 'Interiér', zalozka: 'Interiér',
          t: 'Detailní vysávání včetně koberečků a kufru, parní čištění plastů, u programu 3 mokré čištění koberců, sedaček a textilních částí.' },
        { h: 'Ochrana', zalozka: 'Ochrana',
          t: 'Ochrana plastů, vyleštění skel z obou stran, u exteriéru 3 aplikace vosku a přípravku na pneumatiky. Kůže dostane ošetření a balzamování.' },
        { h: 'Předání', zalozka: 'Předání',
          t: 'Auto si prohlédnete s námi. Po mokrém čištění textilu počítejte se sušením zhruba 24 hodin — vyzvednutí proto plánujeme až na další den.' },
      ],
    },
  },

  /* ---- 04 · Fólie a polepy ----
     POZOR NA OBSAH: plán §25 uvádí, že pro tuhle službu neexistuje žádný
     obsah, fotky ani ceník — je to nová služba. Text níž vychází jen ze
     schváleného popisku na homepage („Reklamní polepy i ochrana laku na
     míru — od návrhu po aplikaci, celý proces zaštítíme od A do Z.").
     Kroky nesou TODO-OBSAH, dokud je klient nepotvrdí. */
  'Folie.dc.html': {
    navClass: ' mg-only-d',
    navmClass: ' mg-only-m',
    footerClass: ' mg-only-d',
    footermClass: ' mg-only-m',
    home: 'index.html',
    shrinkNav: true,
    sluzba: 'folie-a-polepy',
    nav: [
      ['← Všechny služby', 'index.html#sluzby-g', 'up'],
      ['Jak to probíhá', '#postup'],
      ['Návrh na míru',  '#navrh'],
      ['Časté otázky',   '#faq'],
      ['Ceník',          '#cenik'],
      ['Poptávka',       'poptavka.html?sluzba=folie-a-polepy#formular'],
    ],
    navm: [
      ['Jak to probíhá', '#postup'],
      ['Návrh na míru',  '#navrh'],
      ['Časté otázky',   '#faq'],
      ['Ceník',          '#cenik'],
      ['Poptávka',       'poptavka.html?sluzba=folie-a-polepy#formular'],
      ['Galerie',        'galerie.html'],
      ['← Všechny služby', 'index.html#sluzby-m', 'up'],
    ],
    postup: {
      kotva: 'postup',
      sekceClass: 'mg-sec--dark',
      label: 'JAK TO PROBÍHÁ',
      h2: 'Od návrhu po aplikaci',
      perex: 'Celý proces zaštítíme od A do Z — nemusíte obíhat grafika, tiskárnu a aplikátora zvlášť.',
      kroky: [
        { h: 'Řeknete, co potřebujete', zalozka: 'Zadání',
          t: 'Reklamní polep na firemní vozy, změna barvy, nebo ochranná fólie na lak? Podle toho se liší materiál i příprava.' },
        { h: 'Návrh', zalozka: 'Návrh',
          t: 'Připravíme grafický návrh na konkrétní model vozu, ať je předem vidět, jak to bude vypadat — ne až po nalepení.' },
        { h: 'Schválení a tisk', zalozka: 'Schválení',
          t: 'Návrh spolu doladíme. Teprve po vašem odsouhlasení se tiskne a řeže — dokud návrh neschválíte, nic se nevyrábí.' },
        { h: 'Aplikace', zalozka: 'Aplikace',
          t: 'Lak se před lepením musí umýt a odmastit, jinak fólie nedrží. Aplikace probíhá v dílně, ne venku na parkovišti.' },
        { h: 'Předání', zalozka: 'Předání',
          t: 'Vůz předáme s fotkami hotové práce a řekneme, jak se o fólii starat, aby vydržela — hlavně čím a jak vůz mýt.' },
      ],
    },
  },

  /* ---- 06 · Pneuservis ----
     Podstránka se 2026-08-09 smazala a tady vzniká znovu.
     Ceník i technické detaily jsou ověřené — matlgroup-web-plan.md §24.5.
     Původní verze pro srovnání: git show 5f64a59:web/Pneuservis.dc.html */
  'Pneuservis.dc.html': {
    navClass: ' mg-only-d',
    navmClass: ' mg-only-m',
    footerClass: ' mg-only-d',
    footermClass: ' mg-only-m',
    home: 'index.html',
    shrinkNav: true,
    sluzba: 'pneuservis',
    nav: [
      ['← Všechny služby', 'index.html#sluzby-g', 'up'],
      ['Jak to probíhá', '#postup'],
      ['Uskladnění',     '#uskladneni'],
      ['Časté otázky',   '#faq'],
      ['Ceník',          '#cenik'],
      ['Poptávka',       'poptavka.html?sluzba=pneuservis#formular'],
    ],
    navm: [
      ['Jak to probíhá', '#postup'],
      ['Uskladnění',     '#uskladneni'],
      ['Časté otázky',   '#faq'],
      ['Ceník',          '#cenik'],
      ['Poptávka',       'poptavka.html?sluzba=pneuservis#formular'],
      ['Galerie',        'galerie.html'],
      ['← Všechny služby', 'index.html#sluzby-m', 'up'],
    ],
    postup: {
      kotva: 'postup',
      sekceClass: 'mg-sec--dark',
      label: 'JAK TO PROBÍHÁ',
      h2: 'Přezutí bez čekání ve frontě',
      perex: 'Jezdí se na objednání, ne na pořadník. U čekání dostanete kávu a zázemí s toaletou je samozřejmost.',
      kroky: [
        { h: 'Objednáte se', zalozka: 'Objednání',
          t: 'Zavoláte a domluvíme čas. V sezoně se termíny plní rychle, takže čím dřív, tím líp.' },
        { h: 'Demontáž a kontrola', zalozka: 'Kontrola',
          t: 'Kola sundáme a zkontrolujeme hloubku dezénu, opotřebení a stav ventilu. Když je pneumatika na hraně, řekneme to dřív, než ji nazujeme zpátky.' },
        { h: 'Přezutí a vyvážení', zalozka: 'Přezutí',
          t: 'Zouváme komfortní zouvačkou s pomocným ramenem, takže disk zůstane bez šrámů. Součástí přezutí jednoho kola je ventil a závaží 30 g.' },
        { h: 'Montáž a dotažení', zalozka: 'Montáž',
          t: 'Kola nasadíme zpět a dotáhneme. Sundané pneumatiky můžeme rovnou umýt a naimpregnovat.' },
        { h: 'Uskladnění nebo předání', zalozka: 'Předání',
          t: 'Buď si sadu odvezete, nebo ji necháte u nás — omytou, dohuštěnou a uloženou ve stálé teplotě mimo dosah slunce.' },
      ],
    },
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
