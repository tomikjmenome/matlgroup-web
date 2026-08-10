#!/usr/bin/env node
/* ============================================================
   Testy cenové logiky kalkulačky přepravy.
   Bez závislostí — spusť:  node tools/test-kalkulacka.js
   ============================================================ */

const K = require('../public/assets/js/kalkulacka.js');
const T = K.TARIF;

let ok = 0, fail = 0;

function test(nazev, fn) {
  try { fn(); ok++; console.log(`  ✓ ${nazev}`); }
  catch (e) { fail++; console.error(`  ✗ ${nazev}\n      ${e.message}`); }
}
function equal(a, b, co) {
  if (a !== b) throw new Error(`${co || 'hodnota'}: čekáno ${b}, dostal ${a}`);
}
function truthy(v, co) { if (!v) throw new Error(co || 'čekána pravdivá hodnota'); }

const soucet = r => r.rozpis.reduce((a, x) => a + x.castka, 0);

console.log('\nKalkulačka přepravy — cenová logika\n');

/* ---------- vstupní kontrola ---------- */
test('prázdný vstup vrátí chybu, ne NaN', () => {
  truthy(K.spocitejCenu({}).chyba, 'čekána chyba');
  truthy(K.spocitejCenu().chyba, 'čekána chyba i bez argumentu');
});

test('nečíselné km vrátí chybu', () => {
  truthy(K.spocitejCenu({ km: 'abc' }).chyba);
  truthy(K.spocitejCenu({ km: NaN }).chyba);
  truthy(K.spocitejCenu({ km: Infinity }).chyba);
});

test('nula a záporná vzdálenost vrátí chybu', () => {
  truthy(K.spocitejCenu({ km: 0 }).chyba);
  truthy(K.spocitejCenu({ km: -120 }).chyba);
});

test('vzdálenost nad maximum vrátí chybu s odkazem na individuální nabídku', () => {
  const v = K.spocitejCenu({ km: T.maxKm + 1 });
  truthy(v.chyba, 'čekána chyba');
  truthy(/individu/i.test(v.chyba), 'chyba má nabídnout individuální řešení');
});

test('km jako řetězec s desetinnou čárkou projde', () => {
  const v = K.spocitejCenu({ km: '212,4' });
  truthy(!v.chyba, 'nemá být chyba');
  equal(v.km, 212, 'zaokrouhlené km');
});

/* ---------- pásma sazeb ---------- */
test('sazba klesá se vzdáleností', () => {
  const s = [30, 100, 300, 900].map(K.sazbaProKm);
  for (let i = 1; i < s.length; i++) {
    truthy(s[i] < s[i - 1], `sazba pro pásmo ${i} má být nižší (${s})`);
  }
});

test('hranice pásma patří nižšímu pásmu', () => {
  equal(K.sazbaProKm(50), T.pasma[0].sazba, 'přesně 50 km');
  truthy(K.sazbaProKm(51) < T.pasma[0].sazba, '51 km už je levnější pásmo');
});

/* ---------- minimální cena ---------- */
test('krátká trasa spadne na minimální cenu', () => {
  const v = K.spocitejCenu({ km: 5, prepravnik: 'otevreny' });
  equal(v.cena, T.minimalniCena, 'cena za 5 km');
  truthy(v.rozpis.some(r => /minim/i.test(r.popis)), 'rozpis má vysvětlit dorovnání');
});

test('dlouhá trasa minimální cenu překročí', () => {
  truthy(K.spocitejCenu({ km: 300 }).cena > T.minimalniCena);
});

/* ---------- příplatky ---------- */
test('krytý přepravník je dražší než otevřený', () => {
  const o = K.spocitejCenu({ km: 300, prepravnik: 'otevreny' }).cena;
  const k = K.spocitejCenu({ km: 300, prepravnik: 'kryty' }).cena;
  truthy(k > o, `krytý ${k} má být dražší než otevřený ${o}`);
});

test('zpáteční přeprava není dvojnásobek, ale méně', () => {
  const jedna = K.spocitejCenu({ km: 300 }).cena;
  const zpet  = K.spocitejCenu({ km: 300, zpatecni: true }).cena;
  truthy(zpet > jedna, 'zpáteční má být dražší');
  truthy(zpet < jedna * 2, `zpáteční ${zpet} nemá být dvojnásobek ${jedna * 2}`);
});

test('nepojízdné vozidlo přidá pevný příplatek', () => {
  const bez = K.spocitejCenu({ km: 300 });
  const s   = K.spocitejCenu({ km: 300, nepojizdne: true });
  truthy(s.cena > bez.cena, 'má být dražší');
  truthy(s.rozpis.some(r => /nepojízd/i.test(r.popis)), 'rozpis má příplatek pojmenovat');
});

test('příplatky se sčítají, ne přebíjejí', () => {
  const zaklad = K.spocitejCenu({ km: 400 }).cena;
  const vse = K.spocitejCenu({
    km: 400, prepravnik: 'kryty', nepojizdne: true,
    zpatecni: true, vikend: true, zahranici: true
  }).cena;
  truthy(vse > zaklad * 2, `se všemi příplatky ${vse} má výrazně přesáhnout základ ${zaklad}`);
});

/* ---------- integrita výsledku ---------- */
test('součet položek rozpisu se rovná výsledné ceně', () => {
  const varianty = [
    { km: 5 }, { km: 49 }, { km: 50 }, { km: 51 }, { km: 137, prepravnik: 'kryty' },
    { km: 400, zpatecni: true, vikend: true }, { km: 812, prepravnik: 'kryty', zahranici: true },
    { km: 1500, nepojizdne: true, zpatecni: true, vikend: true, zahranici: true }
  ];
  varianty.forEach(v => {
    const r = K.spocitejCenu(v);
    equal(soucet(r), r.cena, `rozpis pro ${JSON.stringify(v)}`);
  });
});

test('cena je zaokrouhlená nahoru na násobek ' + T.zaokrouhleniNa, () => {
  for (let km = 1; km <= 1200; km += 7) {
    const c = K.spocitejCenu({ km, prepravnik: km % 2 ? 'kryty' : 'otevreny' }).cena;
    equal(c % T.zaokrouhleniNa, 0, `cena za ${km} km (${c})`);
  }
});

test('první řádek rozpisu vždy sedí na násobení km × sazba', () => {
  /* Zákazník si to přepočítá na kalkulačce v mobilu. Když v řádku stojí
     „170 km × 26 Kč/km", musí tam být 4 420, ne dorovnaná částka. */
  for (let km = 1; km <= 1200; km += 11) {
    const r = K.spocitejCenu({ km });
    const ocekavano = Math.round(km * K.sazbaProKm(km));
    equal(r.rozpis[0].castka, ocekavano, `první řádek pro ${km} km`);
    truthy(r.rozpis[0].popis.indexOf(String(K.sazbaProKm(km))) !== -1, 'popis má obsahovat sazbu');
  }
});

test('dorovnání proti propadu ceny je v rozpisu vidět', () => {
  /* 170 km spadá do levnějšího pásma, ale nesmí vyjít levněji než 150 km */
  const r = K.spocitejCenu({ km: 170 });
  const kratsi = K.spocitejCenu({ km: 150 });
  truthy(r.cena >= kratsi.cena, `170 km (${r.cena}) nesmí být levnější než 150 km (${kratsi.cena})`);
  truthy(r.rozpis.some(x => /Dorovnání/i.test(x.popis)), 'rozpis musí dorovnání pojmenovat');
  equal(soucet(r), r.cena, 'součet po dorovnání');
});

test('cena roste monotónně se vzdáleností', () => {
  let minula = 0;
  for (let km = 1; km <= 2000; km += 13) {
    const c = K.spocitejCenu({ km }).cena;
    truthy(c >= minula, `cena za ${km} km (${c}) klesla pod předchozí (${minula})`);
    minula = c;
  }
});

test('cena s DPH odpovídá sazbě ' + Math.round(T.dph * 100) + ' %', () => {
  const v = K.spocitejCenu({ km: 300 });
  equal(v.cenaSDph, Math.round(v.cena * (1 + T.dph)), 'cena s DPH');
});

test('formátování částky používá PEVNÉ mezery, aby se cena nezalomila', () => {
  const M = String.fromCharCode(160);   // U+00A0, ne obyčejná mezera
  equal(K.format(4250), '4' + M + '250' + M + 'Kč');
  equal(K.format(950), '950' + M + 'Kč');
  equal(K.format(1234567), '1' + M + '234' + M + '567' + M + 'Kč');
  truthy(!/ /.test(K.format(1234567)), 've výstupu nesmí zůstat obyčejná mezera');
});

/* ---------- výsledek ---------- */
console.log(`\n${fail ? 'CHYBY' : 'OK'} ${ok}/${ok + fail}\n`);
process.exit(fail ? 1 : 0);
