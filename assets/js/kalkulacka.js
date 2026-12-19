/* ============================================================
   Kalkulačka ceny přepravy vozidla.

   Soubor je schválně bez závislostí a funguje jak v prohlížeči
   (window.MGKalk), tak v Node (require) — díky tomu jde cenová
   logika testovat bez prohlížeče:  node tools/test-kalkulacka.js

   Dvě oddělené vrstvy:
     1) spocitejCenu()  — čistá funkce, žádný DOM, žádná síť
     2) najdiTrasu()    — zjištění vzdálenosti po silnici (Nominatim + OSRM)
   ============================================================ */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.MGKalk = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* ==========================================================
     TARIF — jediné místo, kde se mění ceny.

     ⚠️ TODO-OBSAH: čísla níže jsou ORIENTAČNÍ PLACEHOLDERY, které
     musí odsouhlasit klient. Pro službu „Přeprava vozidel" zatím
     neexistuje žádný ceník (viz matlgroup-web-plan.md §25 — služba
     je vedená jako nová, bez podkladů). Než klient dodá skutečné
     sazby, nesmí se z téhle kalkulačky dělat závazná nabídka.
     ========================================================== */
  var TARIF = {
    mena: 'Kč',
    bezDph: true,            // všechny ceny na webu jsou bez DPH
    dph: 0.21,

    minimalniCena: 1800,     // minimální cena výjezdu
    maxKm: 3000,             // nad tohle už jen individuální nabídka
    zaokrouhleniNa: 50,      // konečná cena se zaokrouhlí nahoru na násobek

    /* sazba za kilometr podle celkové délky trasy — čím dál, tím levněji */
    pasma: [
      { do: 50,       sazba: 45 },
      { do: 150,      sazba: 32 },
      { do: 400,      sazba: 26 },
      { do: Infinity, sazba: 22 }
    ],

    priplatky: {
      kryty:      { popis: 'Krytý přepravník',                    podil: 0.35 },
      zpatecni:   { popis: 'Zpáteční přeprava',                   podil: 0.80 },
      vikend:     { popis: 'Víkend nebo svátek',                  podil: 0.15 },
      zahranici:  { popis: 'Zahraniční trasa (mýto, poplatky)',   podil: 0.12 },
      nepojizdne: { popis: 'Nepojízdné vozidlo — naviják a manipulace', pevna: 900 }
    }
  };

  /* ---------- pomocné ---------- */
  function sazbaProKm(km) {
    for (var i = 0; i < TARIF.pasma.length; i++) {
      if (km <= TARIF.pasma[i].do) return TARIF.pasma[i].sazba;
    }
    return TARIF.pasma[TARIF.pasma.length - 1].sazba;
  }

  function nahoruNa(castka, krok) {
    return Math.ceil(castka / krok) * krok;
  }

  /* Podlaha ceny. Bez ní by cena na hranici pásma klesla — 144 km v dražším
     pásmu vyjde víc než 157 km v levnějším, což zákazník právem považuje za
     chybu. Cena za delší trasu proto nikdy neklesne pod cenu za kratší. */
  function podlahaZaklad(km) {
    var nej = { castka: 0, hranice: 0 };
    for (var i = 0; i < TARIF.pasma.length; i++) {
      var p = TARIF.pasma[i];
      if (p.do < km && isFinite(p.do) && p.do * p.sazba > nej.castka) {
        nej = { castka: p.do * p.sazba, hranice: p.do };
      }
    }
    return nej;
  }

  function procenta(podil) {
    return '+' + Math.round(podil * 100) + ' %';
  }

  /* ==========================================================
     spocitejCenu(vstup) → { cena, cenaSDph, rozpis[], km, sazba }
                        nebo { chyba: 'text pro uživatele' }

     vstup: { km, prepravnik: 'otevreny'|'kryty', nepojizdne, zpatecni,
              vikend, zahranici }

     Součet částek v `rozpis` se VŽDY rovná `cena` — díky tomu si
     zákazník může výsledek přepočítat a nic mu v něm nechybí.
     ========================================================== */
  function spocitejCenu(vstup) {
    vstup = vstup || {};

    var km = typeof vstup.km === 'string' ? Number(vstup.km.replace(',', '.')) : vstup.km;
    if (km === null || km === undefined || km === '' || !isFinite(km)) {
      return { chyba: 'Zadejte vzdálenost v kilometrech.' };
    }
    if (km <= 0) {
      return { chyba: 'Vzdálenost musí být větší než nula.' };
    }
    if (km > TARIF.maxKm) {
      return { chyba: 'Trasy nad ' + TARIF.maxKm + ' km počítáme individuálně — ozvěte se nám.' };
    }

    km = Math.round(km);
    var sazba = sazbaProKm(km);
    var poSazbe = Math.round(km * sazba);
    var podlaha = podlahaZaklad(km);
    var zaklad = Math.max(poSazbe, podlaha.castka);

    var rozpis = [{
      popis: 'Přeprava ' + km + ' km × ' + sazba + ' ' + TARIF.mena + '/km',
      castka: poSazbe
    }];

    /* Podlaha se ukazuje jako samostatný řádek. Kdyby se jen tiše přičetla
       k základu, násobení v prvním řádku by zákazníkovi nevycházelo —
       „170 km × 26 Kč/km = 4 800 Kč" vypadá jako chyba, protože to chyba je. */
    if (podlaha.castka > poSazbe) {
      rozpis.push({
        popis: 'Dorovnání — přeprava nestojí méně než za ' + podlaha.hranice + ' km',
        castka: podlaha.castka - poSazbe
      });
    }

    var p = TARIF.priplatky;
    if (vstup.prepravnik === 'kryty') {
      rozpis.push({ popis: p.kryty.popis + ' (' + procenta(p.kryty.podil) + ')', castka: Math.round(zaklad * p.kryty.podil) });
    }
    if (vstup.zpatecni) {
      rozpis.push({ popis: p.zpatecni.popis + ' (' + procenta(p.zpatecni.podil) + ')', castka: Math.round(zaklad * p.zpatecni.podil) });
    }
    if (vstup.vikend) {
      rozpis.push({ popis: p.vikend.popis + ' (' + procenta(p.vikend.podil) + ')', castka: Math.round(zaklad * p.vikend.podil) });
    }
    if (vstup.zahranici) {
      rozpis.push({ popis: p.zahranici.popis + ' (' + procenta(p.zahranici.podil) + ')', castka: Math.round(zaklad * p.zahranici.podil) });
    }
    if (vstup.nepojizdne) {
      rozpis.push({ popis: p.nepojizdne.popis, castka: p.nepojizdne.pevna });
    }

    var soucet = function () {
      return rozpis.reduce(function (a, r) { return a + r.castka; }, 0);
    };

    /* pod minimální cenou se dorovná — ať je v rozpisu vidět proč */
    var mezisoucet = soucet();
    if (mezisoucet < TARIF.minimalniCena) {
      rozpis.push({
        popis: 'Dorovnání na minimální cenu výjezdu (' + TARIF.minimalniCena + ' ' + TARIF.mena + ')',
        castka: TARIF.minimalniCena - mezisoucet
      });
    }

    /* zaokrouhlení nahoru — také jako řádek, aby součet seděl */
    var predZaokrouhlenim = soucet();
    var zaokrouhleno = nahoruNa(predZaokrouhlenim, TARIF.zaokrouhleniNa);
    if (zaokrouhleno !== predZaokrouhlenim) {
      rozpis.push({ popis: 'Zaokrouhlení', castka: zaokrouhleno - predZaokrouhlenim });
    }

    return {
      km: km,
      sazba: sazba,
      cena: zaokrouhleno,
      cenaSDph: Math.round(zaokrouhleno * (1 + TARIF.dph)),
      rozpis: rozpis
    };
  }

  /* ---------- formátování částky po česku: 4 250 Kč ----------
     Oddělovač tisíců i mezera před měnou jsou PEVNÉ (U+00A0) — částka se
     nesmí zalomit přes řádek. Zapsáno escapem schválně: obyčejná a pevná
     mezera vypadají v editoru stejně a rozdíl se pak hledá těžko. */
  function format(castka) {
    var NBSP = String.fromCharCode(160);
    return String(Math.round(castka)).replace(/\B(?=(\d{3})+(?!\d))/g, NBSP) + NBSP + TARIF.mena;
  }

  /* ==========================================================
     2) VZDÁLENOST PO SILNICI

     Dvě veřejná OSM API, obojí bez klíče — proto to funguje i na
     čistě statickém webu (GitHub Pages), kde nemáme kam klíč schovat:
       · Nominatim — název místa → souřadnice
       · OSRM      → trasa po silnici (NE vzdušná čára)

     ⚠️ Podmínky Nominatimu zakazují dotaz na každý stisk klávesy.
     Proto se hledá až po odeslání formuláře, ne našeptávačem, a každý
     výsledek se ukládá do sessionStorage, aby se stejný dotaz neopakoval.

     ⚠️ Veřejný OSRM server nemá garantovanou dostupnost. Když selže,
     UI musí nabídnout ruční zadání km — viz stav 'nedostupne'.
     ========================================================== */
  var API = {
    geo:   'https://nominatim.openstreetmap.org/search',
    trasa: 'https://router.project-osrm.org/route/v1/driving/',
    timeout: 8000,
    staty: 'cz,sk,at,de,pl'
  };

  /* výchozí bod = provozovna, Opatovická 8, Rajhradice */
  var DILNA = {
    lat: 49.0904912, lon: 16.6344997,
    nazev: 'Rajhradice, Opatovická 8', stat: 'cz', obec: 'Rajhradice'
  };

  function cacheGet(klic) {
    try { var v = sessionStorage.getItem('mg-trasa:' + klic); return v ? JSON.parse(v) : null; }
    catch (e) { return null; }
  }
  function cacheSet(klic, hodnota) {
    try { sessionStorage.setItem('mg-trasa:' + klic, JSON.stringify(hodnota)); } catch (e) { /* plné úložiště nevadí */ }
  }

  function ziskej(url, signal) {
    var hlavicky = { 'Accept': 'application/json' };

    /* Podmínky Nominatimu vyžadují, aby se klient identifikoval. Prohlížeč
       posílá vlastní User-Agent i Referer, takže tam se nic nepřidává (a ani
       nejde). Mimo prohlížeč — tedy v testech pod Node — bez něj přijde 403. */
    if (typeof window === 'undefined') {
      hlavicky['User-Agent'] = 'MatlGroupWeb/1.0 (+https://matlgroup.cz; info@matlgroup.cz)';
    }

    return fetch(url, {
      signal: signal,
      headers: hlavicky
    }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    });
  }

  /* s timeoutem — bez něj by uživatel u vypadlého API čekal do nekonečna */
  function sCasovymLimitem(fn) {
    var ac = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var hlidac = setTimeout(function () { if (ac) ac.abort(); }, API.timeout);
    return fn(ac ? ac.signal : undefined).then(
      function (v) { clearTimeout(hlidac); return v; },
      function (e) { clearTimeout(hlidac); throw e; }
    );
  }

  /* ---------- název místa → souřadnice ---------- */
  function najdiMisto(dotaz) {
    var text = String(dotaz || '').trim();
    if (text.length < 2) return Promise.reject(new Error('prazdny-dotaz'));

    var vCache = cacheGet('misto:' + text.toLowerCase());
    if (vCache) return Promise.resolve(vCache);

    var url = API.geo + '?format=jsonv2&limit=1&accept-language=cs&addressdetails=1'
            + '&countrycodes=' + API.staty
            + '&q=' + encodeURIComponent(text);

    return sCasovymLimitem(function (s) { return ziskej(url, s); }).then(function (data) {
      if (!data || !data.length) throw new Error('nenalezeno');
      var a = data[0].address || {};
      var m = {
        lat: parseFloat(data[0].lat),
        lon: parseFloat(data[0].lon),
        nazev: data[0].display_name,
        /* stát se hodí na automatický příplatek za zahraničí — uživatel
           tak nemusí zaškrtávat něco, co je z adresy stejně zřejmé */
        stat: (a.country_code || 'cz').toLowerCase(),
        obec: a.city || a.town || a.village || a.municipality || a.county || data[0].name || text
      };
      cacheSet('misto:' + text.toLowerCase(), m);
      return m;
    });
  }

  /* ---------- dva body → kilometry po silnici ---------- */
  function trasaMeziBody(a, b) {
    var klic = [a.lon, a.lat, b.lon, b.lat].map(function (x) { return x.toFixed(4); }).join(',');
    var vCache = cacheGet('trasa:' + klic);
    if (vCache) return Promise.resolve(vCache);

    var url = API.trasa + a.lon + ',' + a.lat + ';' + b.lon + ',' + b.lat + '?overview=false';

    return sCasovymLimitem(function (s) { return ziskej(url, s); }).then(function (data) {
      if (!data || data.code !== 'Ok' || !data.routes || !data.routes.length) {
        throw new Error('trasa-nenalezena');
      }
      var r = data.routes[0];
      var v = {
        km: Math.round(r.distance / 1000),
        minuty: Math.round(r.duration / 60)
      };
      cacheSet('trasa:' + klic, v);
      return v;
    });
  }

  /* ==========================================================
     najdiTrasu(odkud, kam) → { km, minuty, odkud:{}, kam:{} }

     Prázdné „odkud" znamená výjezd z dílny. Chyby se překládají do
     češtiny, aby se uživateli nikdy neukázala technická hláška.
     ========================================================== */
  function najdiTrasu(odkud, kam) {
    var mistoOdkud = (odkud && String(odkud).trim())
      ? najdiMisto(odkud)
      : Promise.resolve(DILNA);

    return Promise.all([mistoOdkud, najdiMisto(kam)])
      .then(function (body) {
        return trasaMeziBody(body[0], body[1]).then(function (t) {
          return {
            km: t.km, minuty: t.minuty,
            odkud: body[0], kam: body[1],
            zahranici: body[0].stat !== 'cz' || body[1].stat !== 'cz'
          };
        });
      })
      .catch(function (e) {
        var kod = e && e.name === 'AbortError' ? 'timeout' : (e && e.message) || 'chyba';
        var hlasky = {
          'prazdny-dotaz':    { chyba: 'Vyplňte, odkud a kam se má vozidlo přepravit.' },
          'nenalezeno':       { chyba: 'Tohle místo se nepodařilo najít. Zkuste přidat okres nebo stát — třeba „Brno, CZ".' },
          'trasa-nenalezena': { chyba: 'Mezi zadanými místy se nepodařilo najít silniční trasu.' },
          'timeout':          { chyba: 'Vyhledávání trvalo příliš dlouho.', nedostupne: true }
        };
        var v = hlasky[kod] || { chyba: 'Vyhledávání vzdálenosti se nepodařilo.', nedostupne: true };
        return v;
      });
  }

  return {
    TARIF: TARIF,
    DILNA: DILNA,
    spocitejCenu: spocitejCenu,
    sazbaProKm: sazbaProKm,
    najdiTrasu: najdiTrasu,
    najdiMisto: najdiMisto,
    format: format
  };
}));
