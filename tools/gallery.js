/* ============================================================
   Galerie — generuje z web/data/galerie.json:
     · dlaždice do galerie.html (mezi značky MG:GALERIE)
     · nabídky filtrů (MG:FILTRY)
     · stránku pro každou realizaci v galerie/<slug>/index.html
       (adresa /galerie/<slug>/ — shodná s tím, co později poskytne backend,
        takže přechod nebude vyžadovat přesměrování)

   Filtrování běží v prohlížeči nad hotovým HTML — dlaždice jsou v souboru,
   takže je vidí i vyhledávače. Až přijde backend, vrací stejný tvar dat
   a šablona zůstává.
   ============================================================ */

const fs = require('fs');
const path = require('path');
const partials = require('./partials.js');

const SITE = 'https://tomikjmenome.github.io/matlgroup-web';

const SLUZBY = {
  'antikoroze':          'Antikorozní ochrana',
  'nakup-a-prodej':      'Nákup a prodej',
  'cisteni-a-detailing': 'Čištění a detailing',
  'folie-a-polepy':      'Fólie a polepy',
  'preprava-vozidel':    'Přeprava vozidel',
  'pneuservis':          'Pneuservis'
};

/* podstránka služby, pokud už existuje (jinak se odkazuje na rozcestník) */
/* Odvozeno z registru v tools/sluzby.js, ať se seznam neudržuje dvakrát.
   Služba bez hotové stránky se sem nedostane a odkaz míří na rozcestník,
   takže nikdy nevznikne odkaz na neexistující soubor. */
const SLUZBA_URL = Object.fromEntries(
  require('./sluzby.js').SLUZBY.filter(s => s.file).map(s => [s.slug, s.file])
);

const esc = s => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* konfigurace nav/patičky pro generované stránky detailu */
const BASE = '../../';   // detail leží v galerie/<slug>/, takže o dvě úrovně výš

const detailCfg = {
  base: BASE,
  navClass: ' mg-only-d', navmClass: ' mg-only-m',
  footerClass: ' mg-only-d', footermClass: ' mg-only-m',
  home: 'index.html', shrinkNav: true,
  nav: [
    ['← Zpět do galerie', 'galerie.html', 'up'],
    ['Služby',  'index.html#sluzby-g'],
    ['O nás',   'index.html#onas-g'],
    ['Kontakt', 'index.html#kontakt-g']
  ],
  navm: [
    ['Galerie', 'galerie.html'],
    ['Služby',  'index.html#sluzby-m'],
    ['O nás',   'index.html#onas-m'],
    ['Kontakt', 'index.html#kontakt-m']
  ]
};

/* ---------- obsah realizace ----------
   Tělo stránky je pole bloků, které se vykreslí v pořadí ze souboru —
   text a fotky se tak dají prostřídat. Náhled (dlaždice, začátek detailu,
   sociální sítě) je samostatné pole `nahled`, ať se nemusí hledat v obsahu. */
const BLOKY = ['text', 'foto', 'fotky', 'ba'];

function nahled(r){ return r.nahled && r.nahled.src ? r.nahled : null; }
function obsah(r){ return Array.isArray(r.obsah) ? r.obsah : []; }

/* všechny fotky realizace včetně náhledu — pro štítek „N fotek" na dlaždici */
function fotky(r){
  const out = nahled(r) ? [r.nahled] : [];
  obsah(r).forEach(b => {
    if(b.typ === 'foto' && b.src) out.push(b);
    else if(b.typ === 'fotky') (b.polozky || []).forEach(p => out.push(p));
    else if(b.typ === 'ba'){ if(b.before) out.push(b.before); if(b.after) out.push(b.after); }
  });
  return out;
}

/* ---------- dlaždice do mřížky ---------- */
function rokPridani(r){ return r.datum ? String(r.datum).slice(0, 4) : ''; }
function pocetFotek(r){ return fotky(r).length; }

function tile(r){
  const m = nahled(r);
  const nahledHtml = m
    ? `<img class="img-load g-item__img" data-src="${esc(m.src)}" alt="${esc(m.alt)}" width="800" height="600">`
    : `<span class="g-item__ph" aria-hidden="true">${esc((SLUZBY[r.sluzba] || '?').charAt(0))}</span>`;

  const meta = [r.znacka, r.rok].filter(Boolean).join(' · ');
  const n = pocetFotek(r);
  /* text pro vyhledávání — malými písmeny, ať se nemusí porovnávat za běhu */
  const hledat = [r.titulek, r.znacka, r.model, r.rok, r.popis, SLUZBY[r.sluzba]]
    .filter(Boolean).join(' ').toLowerCase();

  return `        <a class="g-item" href="galerie/${esc(r.slug)}/"
           data-sluzba="${esc(r.sluzba)}" data-znacka="${esc(r.znacka || '')}"
           data-pridano="${esc(rokPridani(r))}" data-datum="${esc(r.datum || '')}"
           data-featured="${r.featured ? '1' : '0'}" data-hledat="${esc(hledat)}">
          <span class="g-item__media">${nahledHtml}</span>
          ${r.demo ? '<span class="g-item__demo">UKÁZKA</span>' : ''}
          ${n > 1 ? `<span class="g-item__fotky">${n} fotek</span>` : ''}
          <span class="g-item__info">
            <span class="g-item__sluzba">${esc(SLUZBY[r.sluzba] || r.sluzba)}</span>
            <span class="g-item__h">${esc(r.titulek)}</span>
            ${meta ? `<span class="g-item__meta">${esc(meta)}</span>` : ''}
          </span>
        </a>`;
}

/* ---------- nabídky filtrů (vždy jen hodnoty, které v datech opravdu jsou) ---------- */
function filters(list){
  const uniq = (arr) => [...new Set(arr.filter(Boolean))];
  const sluzby = uniq(list.map(r => r.sluzba));
  const znacky = uniq(list.map(r => r.znacka)).sort((a, b) => a.localeCompare(b, 'cs'));
  /* rok PŘIDÁNÍ (z data realizace), ne rok výroby vozu */
  const roky   = uniq(list.map(rokPridani)).sort((a, b) => b.localeCompare(a));

  const opt = (v, t) => `            <option value="${esc(v)}">${esc(t)}</option>`;
  const volba = (v, t) => `          <button class="g-opt${v === '' ? ' is-on' : ''}" type="button" data-value="${esc(v)}" aria-pressed="${v === '' ? 'true' : 'false'}">
            <span class="g-opt__t">${esc(t)}</span><span class="g-opt__n" data-chip-count=""></span>
          </button>`;

  return `      <button class="g-side__toggle" type="button" data-side-toggle="" aria-expanded="false">
        <span>Filtry a hledání</span><span class="g-side__badge" data-side-badge="" hidden></span>
      </button>

      <div class="g-side__body">
        <div class="g-side__blok">
          <div class="g-search">
            <svg class="g-search__ico" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.6-3.6"></path></svg>
            <input class="g-search__in" type="search" data-gallery-search=""
                   placeholder="Hledat…" aria-label="Hledat v galerii" autocomplete="off">
            <button class="g-search__x" type="button" data-search-clear="" aria-label="Vymazat hledání" hidden>×</button>
          </div>
        </div>

        <div class="g-side__blok" role="group" aria-label="Filtr podle služby" data-filter-chips="sluzba" data-value="">
          <h2 class="g-side__h">Služba</h2>
          <div class="g-opts">
${volba('', 'Vše')}
${sluzby.map(s => volba(s, SLUZBY[s] || s)).join('\n')}
          </div>
        </div>

        <div class="g-side__blok">
          <h2 class="g-side__h">Vozidlo</h2>
          <label class="g-field">
            <span>Značka</span>
            <select data-filter="znacka">
              <option value="">Všechny značky</option>
${znacky.map(z => opt(z, z)).join('\n')}
            </select>
          </label>
          <label class="g-field">
            <span>Rok přidání</span>
            <select data-filter="pridano">
              <option value="">Všechny roky</option>
${roky.map(r => opt(r, r)).join('\n')}
            </select>
          </label>
        </div>

        <button class="g-reset" type="button" data-filter-reset="" hidden>
          <span>Zrušit všechny filtry</span>
        </button>
      </div>`;
}

/* ---------- vykreslení jednoho bloku obsahu ----------
   Skládá se výhradně z komponent, které už v site.css jsou (mg-prose,
   mg-ba, img-slot) — nový blok nesmí zavádět vlastní vzhled. */
function popisek(b){
  return b.popisek ? `\n      <p class="g-blok__popisek">${esc(b.popisek)}</p>` : '';
}

function foto(x, trida){
  return `<div class="img-slot ${trida}"><img class="img-load" data-src="${BASE}${esc(x.src)}" alt="${esc(x.alt)}" style="width:100%;height:100%;object-fit:cover;"></div>`;
}

function blok(b){
  if(b.typ === 'text'){
    /* prázdný řádek dělí odstavce — ať jde napsat delší vyprávění bez HTML */
    const odstavce = String(b.t || '').split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
    return `    <div class="g-blok g-blok--text">
${b.h ? `      <h2 class="g-blok__h">${esc(b.h)}</h2>\n` : ''}      <div class="mg-prose">
${odstavce.map(p => `        <p>${esc(p)}</p>`).join('\n')}
      </div>
    </div>`;
  }

  if(b.typ === 'foto'){
    return `    <div class="g-blok">
      ${foto(b, 'g-blok__foto')}${popisek(b)}
    </div>`;
  }

  if(b.typ === 'fotky'){
    const p = (b.polozky || []);
    return `    <div class="g-blok">
      <div class="g-detail__fotky">
${p.map(x => `        ${foto(x, '')}`).join('\n')}
      </div>${popisek(b)}
    </div>`;
  }

  if(b.typ === 'ba'){
    return `    <div class="g-blok">
      <div class="mg-ba" data-ba="" style="--pos:50%;">
        <div class="mg-ba__layer"><img src="${BASE}${esc(b.before.src)}" alt="${esc(b.before.alt)}"></div>
        <div class="mg-ba__layer mg-ba__after"><img src="${BASE}${esc(b.after.src)}" alt="${esc(b.after.alt)}"></div>
        <span class="mg-ba__tag mg-ba__tag--l"><span>PŘED</span></span>
        <span class="mg-ba__tag mg-ba__tag--r"><span>PO</span></span>
        <input class="mg-ba__range" type="range" min="0" max="100" value="50" aria-label="Posuvník porovnání před a po">
        <div class="mg-ba__handle"></div>
      </div>${popisek(b)}
    </div>`;
  }

  return '';
}

/* ---------- stránka detailu ---------- */
function detailPage(r, prev, next){
  const m = nahled(r);
  const sluzbaNazev = SLUZBY[r.sluzba] || r.sluzba;
  const sluzbaHref = SLUZBA_URL[r.sluzba] || 'index.html#sluzby-g';
  const url = `${SITE}/galerie/${r.slug}/`;
  const popis = r.popis || `${sluzbaNazev} — realizace v dílně Matl Automotive Group v Rajhradicích u Brna.`;
  const ogImg = m ? `${SITE}/${m.src}` : `${SITE}/assets/media/og-image.jpg`;

  const fakta = [
    ['Služba', sluzbaNazev],
    ['Značka', r.znacka],
    ['Model',  r.model],
    ['Rok výroby', r.rok],
    ['Datum realizace', r.datum ? new Date(r.datum).toLocaleDateString('cs-CZ') : null]
  ].filter(([, v]) => v);

  /* tělo stránky — bloky v pořadí ze souboru */
  const blokyHtml = obsah(r).map(blok).filter(Boolean).join('\n\n');
  const obsahBlok = blokyHtml ? `\n    <div class="g-detail__obsah">\n${blokyHtml}\n    </div>` : '';

  const sousedi = [
    prev ? `<a class="g-detail__nav g-detail__nav--prev" href="../${esc(prev.slug)}/"><span>← Předchozí</span><strong>${esc(prev.titulek)}</strong></a>` : '<span></span>',
    next ? `<a class="g-detail__nav g-detail__nav--next" href="../${esc(next.slug)}/"><span>Další →</span><strong>${esc(next.titulek)}</strong></a>` : '<span></span>'
  ].join('\n      ');

  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Úvod', item: SITE + '/' },
        { '@type': 'ListItem', position: 2, name: 'Galerie', item: SITE + '/galerie.html' },
        { '@type': 'ListItem', position: 3, name: r.titulek, item: url }
      ]},
      ...(m ? [{ '@type': 'ImageObject', contentUrl: `${SITE}/${m.src}`, caption: m.alt, representativeOfPage: true }] : [])
    ]
  };

  return `<!DOCTYPE html>
<html lang="cs">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(r.titulek)} — galerie | Matl Automotive Group</title>
<meta name="description" content="${esc(popis)}">
<meta name="theme-color" content="#101113">
<link rel="canonical" href="${url}">
<meta property="og:type" content="article">
<meta property="og:locale" content="cs_CZ">
<meta property="og:site_name" content="Matl Automotive Group">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(r.titulek)} — Matl Automotive Group">
<meta property="og:description" content="${esc(popis)}">
<meta property="og:image" content="${ogImg}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${ogImg}">
<link rel="icon" href="${BASE}assets/media/favicon.ico" sizes="any">
<link rel="icon" type="image/svg+xml" href="${BASE}assets/media/favicon.svg">
<link rel="apple-touch-icon" href="${BASE}assets/media/favicon-512.png">
<link rel="stylesheet" href="${BASE}assets/css/fonts.css">
<link rel="stylesheet" href="${BASE}assets/css/main.css">
<link rel="stylesheet" href="${BASE}assets/css/site.css">
<link rel="stylesheet" href="${BASE}assets/css/loader.css">
<script type="application/ld+json">
${JSON.stringify(ld, null, 2)}
</script>
</head>
<body>

${partials.LOADER()}

${partials.NAV(detailCfg)}

${partials.NAVM(detailCfg)}

<header class="mg-phero mg-phero--slim">
  <div class="mg-tex"></div>
  <div class="mg-phero__accent"></div>
  <div class="mg-phero__in mg-wrap">
    <nav class="mg-crumbs" aria-label="Drobečková navigace" style="margin-bottom:18px;">
      <a href="${BASE}index.html">Úvod</a><span>›</span><a href="${BASE}galerie.html">Galerie</a><span>›</span><span style="color:#fff;">${esc(r.titulek)}</span>
    </nav>
    <span class="mg-phero__kicker">${esc(sluzbaNazev.toUpperCase())}</span>
    <h1 class="mg-phero__h1">${esc(r.titulek)}</h1>
  </div>
</header>

<section class="mg-sec">
  <div class="mg-wrap" data-reveal="">
    ${r.demo ? '<div class="mg-notice"><div><span class="mg-notice__h">Ukázkový záznam</span><p class="mg-notice__t">Tahle realizace je zatím jen ukázka, aby bylo vidět, jak bude galerie fungovat. Skutečné zakázky a fotky sem doplníme.</p></div></div>' : ''}
    ${m ? `<div class="g-detail__hlavni img-slot"><img class="img-load" data-src="${BASE}${esc(m.src)}" alt="${esc(m.alt)}" style="width:100%;height:100%;object-fit:cover;"></div>`
        : '<div class="mg-empty"><span class="mg-empty__tex"></span><span class="mg-empty__h">Fotky připravujeme</span><p class="mg-empty__t">K téhle realizaci zatím fotodokumentaci nemáme.</p></div>'}

    <div class="g-detail__pod">
      <div class="g-detail__text">
        <h2 class="mg-sec__h2" style="font-size:36px;margin-bottom:18px;">O realizaci</h2>
        <div class="mg-prose"><p>${esc(popis)}</p></div>
        <a class="mg-btn mg-btn--red mg-btn--md" href="${BASE}${esc(sluzbaHref)}"><span>Více o službě ${esc(sluzbaNazev)}</span></a>
      </div>
      <dl class="g-detail__fakta">
${fakta.map(([k, v]) => `        <div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('\n')}
      </dl>
    </div>
${obsahBlok}

    <div class="g-detail__sousedi">
      ${sousedi}
    </div>
  </div>
</section>

${partials.FOOTER(detailCfg)}

${partials.FOOTERM(detailCfg)}

<script src="${BASE}assets/js/main.js"></script>
</body>
</html>
`;
}

/* ---------- vstupní bod pro build ---------- */
function build(webDir, { check = false } = {}){
  const raw = JSON.parse(fs.readFileSync(path.join(webDir, 'data', 'galerie.json'), 'utf8'));
  const list = raw.realizace || [];

  /* nejnovější první; bez data na konec */
  const sorted = list.slice().sort((a, b) => (b.datum || '').localeCompare(a.datum || ''));

  const problems = [];
  const seen = new Set();
  list.forEach(r => {
    if(!r.slug || !r.titulek || !r.sluzba) problems.push(`záznam bez slug/titulek/sluzba: ${JSON.stringify(r).slice(0, 60)}`);
    if(seen.has(r.slug)) problems.push(`duplicitní slug: ${r.slug}`);
    seen.add(r.slug);
    if(!SLUZBY[r.sluzba]) problems.push(`neznámá služba "${r.sluzba}" u ${r.slug}`);
    if(r.media) problems.push(`${r.slug}: "media" už neexistuje — náhled patří do "nahled", zbytek do "obsah"`);

    /* alt u každé fotky, ať se na web nedostane obrázek bez popisu */
    fotky(r).forEach(f => {
      if(!f.src) problems.push(`fotka bez src v ${r.slug}`);
      if(!f.alt) problems.push(`chybí alt u fotky v ${r.slug}`);
    });

    obsah(r).forEach((b, i) => {
      const kde = `${r.slug}, blok ${i + 1}`;
      if(!BLOKY.includes(b.typ)){
        problems.push(`${kde}: neznámý typ "${b.typ}" (povolené: ${BLOKY.join(', ')})`);
        return;
      }
      if(b.typ === 'text' && !String(b.t || '').trim()) problems.push(`${kde}: prázdný text`);
      if(b.typ === 'fotky' && !(b.polozky || []).length) problems.push(`${kde}: žádné fotky v "polozky"`);
      if(b.typ === 'ba' && !(b.before && b.after)) problems.push(`${kde}: porovnání potřebuje "before" i "after"`);
    });
  });

  const written = [];
  /* stránky detailu */
  sorted.forEach((r, i) => {
    const html = detailPage(r, sorted[i - 1], sorted[i + 1]);
    const dir = path.join(webDir, 'galerie', r.slug);
    const file = path.join(dir, 'index.html');
    fs.mkdirSync(dir, { recursive: true });
    const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
    if(old !== html){
      if(check) problems.push(`neaktuální: galerie/${r.slug}/index.html`);
      else { fs.writeFileSync(file, html, 'utf8'); written.push(`galerie/${r.slug}/`); }
    }
  });

  return {
    blocks: {
      GALERIE: sorted.map(tile).join('\n'),
      FILTRY:  filters(list)
    },
    pocet: sorted.length,
    written,
    problems
  };
}

module.exports = { build, SLUZBY };
