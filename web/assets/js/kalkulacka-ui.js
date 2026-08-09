/* ============================================================
   Obsluha kalkulačky přepravy v prohlížeči.

   Cenová logika ani volání API tu NEJSOU — ty žijí v kalkulacka.js,
   aby šly testovat bez prohlížeče. Tenhle soubor jen propojuje
   formulář s výsledkem a hlídá stavy rozhraní.

   Stavy: klid → hledám → hotovo | chyba | nedostupné API (ruční km)
   ============================================================ */
(function () {
  'use strict';

  var K = window.MGKalk;
  var box = document.querySelector('[data-kalk]');
  if (!K || !box) return;

  var form     = box.querySelector('[data-kalk-form]');
  var vysledek = box.querySelector('[data-kalk-vysledek]');
  var stav     = box.querySelector('[data-kalk-stav]');
  var rucne    = box.querySelector('[data-kalk-rucne]');
  var poleKm   = box.querySelector('[name="km"]');
  var tlacitko = box.querySelector('[data-kalk-submit]');

  /* Bez JS je formulář schovaný (viz .mg-kalk[hidden]) — tady ho odkrýváme,
     aby se návštěvníkovi bez JS nenabízelo něco, co nefunguje. */
  box.hidden = false;

  var posledni = null;   // poslední spočítaný výsledek, pro odkaz do poptávky

  function nastavStav(druh, text) {
    box.setAttribute('data-stav', druh);
    stav.textContent = text || '';
    stav.hidden = !text;
  }

  function odemkniRucni(duvod) {
    rucne.hidden = false;
    nastavStav('rucne', duvod + ' Zadejte prosím vzdálenost v kilometrech ručně.');
    poleKm.focus();
  }

  /* ---------- vykreslení výsledku ---------- */
  function vykresli(cena, trasa) {
    var polozky = cena.rozpis.map(function (r) {
      return '<li><span>' + r.popis + '</span><strong>' + K.format(r.castka) + '</strong></li>';
    }).join('');

    var kudy = trasa
      ? '<p class="mg-kalk__kudy">' + trasa.odkud.obec + ' → ' + trasa.kam.obec +
        ' · ' + trasa.km + ' km po silnici · přibližně ' + hodinyMinuty(trasa.minuty) + ' jízdy</p>'
      : '<p class="mg-kalk__kudy">Zadaná vzdálenost: ' + cena.km + ' km</p>';

    vysledek.innerHTML =
      kudy +
      '<div class="mg-kalk__castka">' +
        '<span class="mg-kalk__castka-l">Orientační cena</span>' +
        '<strong class="mg-kalk__castka-v">' + K.format(cena.cena) + '</strong>' +
        '<span class="mg-kalk__castka-d">bez DPH · s DPH ' + K.format(cena.cenaSDph) + '</span>' +
      '</div>' +
      '<ul class="mg-kalk__rozpis">' + polozky + '</ul>' +
      '<p class="mg-kalk__disclaimer">Jde o <strong>orientační propočet, ne o závaznou nabídku.</strong> ' +
        'Konečnou cenu potvrdíme podle stavu vozidla, termínu a dostupnosti přepravníku.</p>' +
      '<div class="mg-kalk__akce">' +
        '<a class="mg-btn mg-btn--red mg-btn--md" data-kalk-poptat href="#"><span>Nezávazně poptat tuhle přepravu</span></a>' +
        '<a class="mg-btn mg-btn--dark mg-btn--md" href="tel:+420732760085"><span>Zavolat 732 760 085</span></a>' +
      '</div>';

    vysledek.hidden = false;

    /* pořadové číslo řádku → CSS si z něj spočítá prodlevu */
    var radky = vysledek.querySelectorAll('.mg-kalk__rozpis li');
    [].forEach.call(radky, function (li, i) { li.style.setProperty('--i', i); });
    vysledek.style.setProperty('--radku', radky.length);

    rozjedAnimaci();
    odpocitej(vysledek.querySelector('.mg-kalk__castka-v'), cena.cena);
    odkazDoPoptavky(cena, trasa);
  }

  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Třídu je nutné sundat a po překreslení vrátit, jinak se animace
     při druhém výpočtu neopakuje — prohlížeč ji považuje za doběhlou. */
  function rozjedAnimaci() {
    if (reduce) return;
    vysledek.classList.remove('is-in');
    void vysledek.offsetWidth;
    vysledek.classList.add('is-in');
  }

  /* Cena nenaskočí, ale doběhne. Formátování drží kalkulacka.js, ať se
     pevné mezery řeší na jednom místě. */
  function odpocitej(el, cil) {
    if (!el) return;
    if (reduce) { el.textContent = K.format(cil); return; }

    var trvani = 650, start = null;
    function krok(cas) {
      if (start === null) start = cas;
      var t = Math.min((cas - start) / trvani, 1);
      var e = 1 - Math.pow(1 - t, 3);           // zpomalení na konci
      el.textContent = K.format(Math.round(cil * e));
      if (t < 1) requestAnimationFrame(krok);
    }
    requestAnimationFrame(krok);
  }

  function hodinyMinuty(m) {
    var h = Math.floor(m / 60), z = m % 60;
    return h ? (h + ' h ' + z + ' min') : (z + ' min');
  }

  /* ---------- předvyplnění poptávky ---------- */
  function odkazDoPoptavky(cena, trasa) {
    var a = vysledek.querySelector('[data-kalk-poptat]');
    if (!a) return;

    var d = new URLSearchParams();
    d.set('sluzba', 'preprava-vozidel');
    d.set('odkud', trasa ? trasa.odkud.obec : 'Rajhradice');
    d.set('kam', trasa ? trasa.kam.obec : '');
    d.set('km', String(cena.km));
    d.set('prepravnik', hodnota('prepravnik') === 'kryty' ? 'krytý' : 'otevřený');
    d.set('cena', String(cena.cena));

    /* #formular: návštěvník má přistát rovnou na formuláři s předvyplněnou
       trasou, ne na začátku stránky, kde by musel scrollovat a hledat ho.
       Doskrolování obstará obsluha kotev v main.js. */
    a.setAttribute('href', 'poptavka.html?' + d.toString() + '#formular');
  }

  /* ---------- čtení formuláře ---------- */
  function hodnota(jmeno) {
    var el = form.elements[jmeno];
    if (!el) return null;
    return el.type === 'checkbox' ? el.checked : el.value;
  }

  function volby() {
    return {
      prepravnik: hodnota('prepravnik'),
      nepojizdne: hodnota('nepojizdne'),
      zpatecni:   hodnota('zpatecni'),
      vikend:     hodnota('vikend')
    };
  }

  /* ---------- hlavní běh ---------- */
  function spocitej(e) {
    if (e) e.preventDefault();

    var kam = hodnota('kam');
    var rucniKm = poleKm.value;

    /* ruční režim: vzdálenost už máme, API neřešíme */
    if (!rucne.hidden && rucniKm) {
      var v = volby();
      v.km = rucniKm;
      v.zahranici = hodnota('zahranici');
      var c = K.spocitejCenu(v);
      if (c.chyba) { nastavStav('chyba', c.chyba); return; }
      nastavStav('hotovo', '');
      posledni = { cena: c, trasa: null };
      vykresli(c, null);
      return;
    }

    if (!kam || !kam.trim()) {
      nastavStav('chyba', 'Vyplňte, kam se má vozidlo přepravit.');
      form.elements['kam'].focus();
      return;
    }

    nastavStav('hleda', 'Hledám trasu po silnici…');
    tlacitko.disabled = true;
    vysledek.hidden = true;

    K.najdiTrasu(hodnota('odkud'), kam).then(function (trasa) {
      tlacitko.disabled = false;

      if (trasa.chyba) {
        if (trasa.nedostupne) odemkniRucni(trasa.chyba);
        else nastavStav('chyba', trasa.chyba);
        return;
      }

      var v = volby();
      v.km = trasa.km;
      v.zahranici = trasa.zahranici;      // z adresy, uživatel nic neřeší

      var c = K.spocitejCenu(v);
      if (c.chyba) {
        /* trasa je delší, než jakou umíme nacenit tabulkou */
        nastavStav('chyba', c.chyba);
        return;
      }

      nastavStav('hotovo', '');
      posledni = { cena: c, trasa: trasa };
      vykresli(c, trasa);
    }).catch(function () {
      tlacitko.disabled = false;
      odemkniRucni('Vyhledávání vzdálenosti se nepodařilo.');
    });
  }

  form.addEventListener('submit', spocitej);

  /* Změna volby po výpočtu cenu rovnou přepočítá — ale jen z už zjištěné
     vzdálenosti, aby se kvůli přepnutí přepravníku znovu nevolalo API
     (podmínky Nominatimu opakované dotazy neradi vidí). */
  form.addEventListener('change', function (e) {
    if (!posledni || e.target === poleKm) return;
    if (e.target.name === 'odkud' || e.target.name === 'kam') return;

    var v = volby();
    v.km = posledni.cena.km;
    v.zahranici = posledni.trasa ? posledni.trasa.zahranici : hodnota('zahranici');

    var c = K.spocitejCenu(v);
    if (c.chyba) { nastavStav('chyba', c.chyba); return; }
    posledni.cena = c;
    vykresli(c, posledni.trasa);
  });

  /* Když uživatel přepíše cíl, starý výsledek zmizí — ať u nové trasy
     nesvítí cena z té předchozí. */
  ['odkud', 'kam'].forEach(function (jmeno) {
    var el = form.elements[jmeno];
    if (el) el.addEventListener('input', function () {
      vysledek.hidden = true;
      posledni = null;
      nastavStav('klid', '');
    });
  });
}());
