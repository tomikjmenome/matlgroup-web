#!/usr/bin/env node
/* ============================================================
   Vloží sdílené bloky (nav, patička) do všech stránek ve web/.

   Použití:   node tools/build.js
              node tools/build.js --check     (jen ověří, nic nezapíše)

   Jak to funguje: ve stránce jsou značky
       <!-- MG:NAV -->  ...vygenerovaný obsah...  <!-- /MG:NAV -->
   a skript přepíše jen to mezi nimi. Stránky tak zůstávají
   plnohodnotné statické HTML — nic se nedogeneruje v prohlížeči,
   takže odkazy vidí i vyhledávače.
   ============================================================ */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const WEB = path.join(ROOT, 'web');
const pages = require('./pages.js');
const partials = require('./partials.js');
const gallery = require('./gallery.js');
const slides = require('./slides.js');
const sluzby = require('./sluzby.js');

const check = process.argv.includes('--check');
let changed = 0, problems = 0;

/* galerie: dlaždice a filtry do galerie.html + stránka pro každou realizaci */
const gal = gallery.build(WEB, { check });
gal.problems.forEach(p => { console.error(`  GALERIE  ${p}`); problems++; });
gal.written.forEach(f => console.log(`  zapsáno     ${f}`));
changed += gal.written.length;
console.log(`  galerie     ${gal.pocet} realizací`);

for (const [file, cfg] of Object.entries(pages)) {
  const full = path.join(WEB, file);
  if (!fs.existsSync(full)) {
    console.error(`  CHYBÍ  ${file} — je v pages.js, ale ne ve web/`);
    problems++;
    continue;
  }

  const before = fs.readFileSync(full, 'utf8');
  let after = before;

  /* COOKIES tu záměrně není — lišta se souhlasem se ze stránek odstranila,
     dokud web nepoužívá nic, co souhlas vyžaduje (AI-PLAN.md §5 bod 7). */
  const blocks = ['LOADER', 'NAV', 'NAVM', 'FOOTER', 'FOOTERM'];
  if (cfg.galerie) blocks.push('GALERIE', 'FILTRY');
  /* sekce "jak to probíhá" se generuje ze sdílené šablony — viz tools/slides.js */
  if (cfg.postup) blocks.push('POSTUP');
  /* blok „další služby" — generuje se z registru v tools/sluzby.js, ať se
     po vzniku nové podstránky nemusí přepisovat na všech ostatních */
  if (cfg.sluzba) blocks.push('DALSI');

  for (const block of blocks) {
    const re = new RegExp(`(<!-- MG:${block} -->)[\\s\\S]*?(<!-- /MG:${block} -->)`);
    if (!re.test(after)) {
      console.error(`  CHYBÍ ZNAČKA  ${file}: <!-- MG:${block} --> ... <!-- /MG:${block} -->`);
      problems++;
      continue;
    }
    const html = block === 'POSTUP'
      ? slides.postup(cfg.postup, cfg.base || '')
      : block === 'DALSI'
        ? sluzby.dalsi(cfg.sluzba, cfg.base || '')
        : (gal.blocks[block] !== undefined ? gal.blocks[block] : partials[block](cfg));
    // $ v generovaném HTML by se v replace() choval jako odkaz na skupinu
    after = after.replace(re, (_m, open, close) => `${open}\n${html}\n${close}`);
  }

  if (after === before) {
    console.log(`  beze změny  ${file}`);
  } else if (check) {
    console.error(`  NEAKTUÁLNÍ  ${file} — spusť: node tools/build.js`);
    problems++;
  } else {
    fs.writeFileSync(full, after, 'utf8');
    console.log(`  zapsáno     ${file}`);
    changed++;
  }
}

if (problems) {
  console.error(`\nDokončeno s ${problems} problém(y).`);
  process.exit(1);
}
console.log(`\nHotovo — upraveno souborů: ${changed}.`);
