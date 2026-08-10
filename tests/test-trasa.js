#!/usr/bin/env node
/* ============================================================
   Test vyhledávání vzdálenosti proti ŽIVÉMU API (Nominatim + OSRM).
   Spusť:  node tools/test-trasa.js

   Klíčové je, že se měří trasa PO SILNICI, ne vzdušná čára — proto
   se každý výsledek porovnává i s přímou vzdáleností mezi body.

   Vyžaduje připojení k internetu. Když jsou služby nedostupné,
   test to napíše a skončí kódem 2 (odlišeno od skutečné chyby = 1).
   ============================================================ */

const K = require('../public/assets/js/kalkulacka.js');

let ok = 0, fail = 0, nedostupne = 0;

async function test(nazev, fn) {
  try { await fn(); ok++; console.log(`  ✓ ${nazev}`); }
  catch (e) {
    if (e.nedostupne) { nedostupne++; console.warn(`  ⚠ ${nazev} — API nedostupné: ${e.message}`); }
    else { fail++; console.error(`  ✗ ${nazev}\n      ${e.message}`); }
  }
}
function truthy(v, co) { if (!v) throw new Error(co || 'čekána pravdivá hodnota'); }

/* přímá vzdálenost mezi body — referenční „vzdušná čára" */
function vzdusnaCara(a, b) {
  const R = 6371, rad = x => x * Math.PI / 180;
  const dLat = rad(b.lat - a.lat), dLon = rad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(h)));
}

async function trasa(odkud, kam) {
  const v = await K.najdiTrasu(odkud, kam);
  if (v.chyba && v.nedostupne) { const e = new Error(v.chyba); e.nedostupne = true; throw e; }
  return v;
}

(async function () {
  console.log('\nVyhledávání trasy — živé API (Nominatim + OSRM)\n');

  await test('Rajhradice → Praha vrátí 190–230 km po silnici', async () => {
    const v = await trasa('Rajhradice', 'Praha');
    truthy(!v.chyba, `neočekávaná chyba: ${v.chyba}`);
    truthy(v.km >= 190 && v.km <= 230, `čekáno 190–230 km, dostal ${v.km} km`);
  });

  await test('výsledek je delší než vzdušná čára (tedy jde opravdu o silnici)', async () => {
    const v = await trasa('Rajhradice', 'Praha');
    const primo = vzdusnaCara(v.odkud, v.kam);
    truthy(v.km > primo, `silnice ${v.km} km musí být delší než vzdušná čára ${primo} km`);
    truthy(v.km < primo * 1.6, `silnice ${v.km} km je nepravděpodobně delší než vzdušná čára ${primo} km`);
  });

  await test('trasa vrací i dobu jízdy v rozumném rozsahu', async () => {
    const v = await trasa('Rajhradice', 'Praha');
    truthy(v.minuty > 60 && v.minuty < 300, `čekáno 60–300 min, dostal ${v.minuty} min`);
  });

  await test('Rajhradice → Vídeň (zahraničí) vrátí 120–170 km', async () => {
    const v = await trasa('Rajhradice', 'Wien, AT');
    truthy(!v.chyba, `neočekávaná chyba: ${v.chyba}`);
    truthy(v.km >= 120 && v.km <= 170, `čekáno 120–170 km, dostal ${v.km} km`);
  });

  await test('zahraniční cíl se rozpozná sám, tuzemský ne', async () => {
    const ven = await trasa('Rajhradice', 'Wien, AT');
    truthy(ven.zahranici === true, `Vídeň má být zahraničí (stát: ${ven.kam.stat})`);
    const doma = await trasa('Rajhradice', 'Praha');
    truthy(doma.zahranici === false, `Praha nemá být zahraničí (stát: ${doma.kam.stat})`);
  });

  await test('prázdné „odkud" počítá výjezd z dílny', async () => {
    const v = await trasa('', 'Praha');
    truthy(!v.chyba, `neočekávaná chyba: ${v.chyba}`);
    truthy(v.km >= 190 && v.km <= 230, `čekáno 190–230 km z dílny, dostal ${v.km} km`);
    truthy(/Rajhradice/i.test(v.odkud.nazev), 'výchozí bod má být dílna v Rajhradicích');
  });

  await test('nesmyslný vstup vrátí českou hlášku, ne pád', async () => {
    const v = await K.najdiTrasu('Rajhradice', 'xyzxyzxyz-neexistuje-123');
    truthy(v.chyba, 'čekána chyba');
    truthy(!v.nedostupne, 'tohle není výpadek API, ale nenalezené místo');
    truthy(/nenajít|nepodařilo|najít/i.test(v.chyba), `hláška má být srozumitelná, dostal: ${v.chyba}`);
  });

  await test('kalkulačka spočítá cenu z nalezené vzdálenosti', async () => {
    const v = await trasa('Rajhradice', 'Praha');
    const c = K.spocitejCenu({ km: v.km, prepravnik: 'kryty' });
    truthy(!c.chyba, `cena se nespočítala: ${c.chyba}`);
    truthy(c.cena > K.TARIF.minimalniCena, 'cena za Prahu má přesáhnout minimum');
    console.log(`      (Praha ${v.km} km, krytý přepravník → ${K.format(c.cena)} bez DPH)`);
  });

  if (nedostupne) {
    console.warn(`\n⚠ ${nedostupne} test(ů) neproběhlo — veřejné OSM API je nedostupné.`);
    console.warn('  Na webu tenhle stav vede na ruční zadání km, takže stránka funguje dál.\n');
    process.exit(fail ? 1 : 2);
  }
  console.log(`\n${fail ? 'CHYBY' : 'OK'} ${ok}/${ok + fail}\n`);
  process.exit(fail ? 1 : 0);
})();
