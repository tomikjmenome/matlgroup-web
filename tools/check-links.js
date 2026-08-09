#!/usr/bin/env node
/* ============================================================
   Kontrola odkazů. Projde všechny .html ve web/ a ověří, že
   každý interní odkaz (href/src) míří na soubor, který existuje,
   a že každá kotva #sekce má na cílové stránce svůj prvek.

   Použití:   node tools/check-links.js

   Externí odkazy (http, tel:, mailto:) se neověřují — jen se spočítají.
   ============================================================ */

const fs = require('fs');
const path = require('path');

const WEB = path.join(__dirname, '..', 'web');

/* Web běží na GitHub Pages v podadresáři, takže absolutní odkazy (404.html)
   začínají tímhle prefixem. Pro kontrolu ho odřízneme na kořen web/. */
const BASE = '/matlgroup-web/';

/* ---------- načtení všech stránek ---------- */
function htmlFiles(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) { if (e.name !== 'assets') htmlFiles(full, out); }
    else if (e.name.endsWith('.html')) out.push(full);
  }
  return out;
}

const files = htmlFiles(WEB);
const doc = new Map();   // relativní cesta → obsah
files.forEach(f => doc.set(path.relative(WEB, f).replace(/\\/g, '/'), fs.readFileSync(f, 'utf8')));

/* ---------- id, na která se dá odkazovat ---------- */
const idsOf = html => new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]));
const ids = new Map();
doc.forEach((html, rel) => ids.set(rel, idsOf(html)));

/* adresář/ → adresář/index.html */
function resolveTarget(rel) {
  if (doc.has(rel)) return rel;
  const asIndex = rel.replace(/\/$/, '') + '/index.html';
  if (doc.has(asIndex)) return asIndex;
  return null;
}

let chyb = 0, internich = 0, externich = 0, kotev = 0;

doc.forEach((html, rel) => {
  const dir = path.posix.dirname(rel);
  const odkazy = [...html.matchAll(/\s(?:href|src)="([^"]+)"/g)].map(m => m[1]);

  for (const raw of odkazy) {
    if (/^(https?:|tel:|mailto:|data:|javascript:)/i.test(raw)) { externich++; continue; }

    /* absolutní odkaz v rámci webu → přepočítat na cestu relativní ke kořeni */
    let odkaz = raw;
    if (odkaz.startsWith('/')) {
      if (!odkaz.startsWith(BASE)) {
        console.error(`  ZÁKLADNA ${rel}  →  ${raw}  (absolutní odkaz mimo ${BASE})`);
        chyb++;
        continue;
      }
      odkaz = odkaz.slice(BASE.length) || 'index.html';
      if (odkaz.startsWith('#')) odkaz = 'index.html' + odkaz;
    }

    const [cestaRaw, hash] = odkaz.split('#');
    const cesta = (raw.startsWith('/') && cestaRaw === '') ? 'index.html' : cestaRaw;

    /* čistá kotva v rámci téže stránky */
    if (cesta === '') {
      kotev++;
      if (hash && !ids.get(rel).has(decodeURIComponent(hash))) {
        console.error(`  KOTVA   ${rel}  →  #${hash}  (na stránce není prvek s tímhle id)`);
        chyb++;
      }
      continue;
    }

    /* soubor: odstranit ?query, složit relativně k adresáři stránky */
    const bezQuery = cesta.split('?')[0];
    /* absolutní odkaz se skládá od kořene web/, relativní od adresáře stránky */
    const zaklad = raw.startsWith('/') ? '' : (dir === '.' ? '' : dir);
    const cil = path.posix.normalize(path.posix.join(zaklad, bezQuery));
    const abs = path.join(WEB, cil);
    internich++;

    if (bezQuery.endsWith('.html') || bezQuery.endsWith('/')) {
      const target = resolveTarget(cil);
      if (!target) {
        console.error(`  ODKAZ   ${rel}  →  ${raw}  (soubor neexistuje)`);
        chyb++;
        continue;
      }
      if (hash) {
        kotev++;
        if (!ids.get(target).has(decodeURIComponent(hash))) {
          console.error(`  KOTVA   ${rel}  →  ${raw}  (v ${target} není id="${hash}")`);
          chyb++;
        }
      }
    } else if (!fs.existsSync(abs)) {
      console.error(`  SOUBOR  ${rel}  →  ${raw}  (neexistuje)`);
      chyb++;
    }
  }
});

console.log(`\nStránek: ${doc.size} · interních odkazů: ${internich} · kotev: ${kotev} · externích (nekontrolováno): ${externich}`);
if (chyb) { console.error(`CHYB: ${chyb}`); process.exit(1); }
console.log('OK — všechny interní odkazy i kotvy sedí.');
