/* MatlGroup — interakce: plynulé kotvy, hover styly, reveal on scroll, count-up */
(function(){
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- kotvy ----------
     Pevné scroll-margin-top nestačí: lepkavý nav se při scrollu zmenšuje
     (88 → 60 px na desktopu). Cíl se spočítá jednou, ale než tam scroll dojede,
     lišta se smrskne — sekce pak dosedne o desítky pixelů jinam.
     Proto se odsazení bere ze skutečné výšky lišty a po dojetí se dorovná. */
  var MG_GAP = 24;   // vzduch mezi spodkem lišty a začátkem sekce (chceš níž? zvětši)

  function mgStickyH(){
    var h = 0;
    document.querySelectorAll('nav').forEach(function(n){
      if(getComputedStyle(n).position !== 'sticky') return;
      if(!n.offsetParent && getComputedStyle(n).display === 'none') return;
      var r = n.getBoundingClientRect();
      if(r.height && r.top <= 1) h = Math.max(h, r.height);
    });
    return h;
  }

  /* scroll-margin-top se nastaví na aktuální výšku lišty a scrolluje se přes
     scrollIntoView — tedy stejným mechanismem jako dřív, jen se správným odsazením */
  function mgGoTo(el, smooth){
    el.style.scrollMarginTop = (mgStickyH() + MG_GAP) + 'px';
    el.scrollIntoView({behavior: (smooth && !reduce) ? 'smooth' : 'instant', block:'start'});

    // po dojetí přeměř — lišta je teď ve své konečné (zmenšené) výšce
    var tries = 0;
    function settle(){
      var want = mgStickyH() + MG_GAP;
      if(Math.abs(el.getBoundingClientRect().top - want) > 2 && tries < 4){
        tries++;
        el.style.scrollMarginTop = want + 'px';
        el.scrollIntoView({behavior:'instant', block:'start'});
        requestAnimationFrame(settle);
      }
    }
    if(smooth && !reduce && 'onscrollend' in window){
      window.addEventListener('scrollend', function once(){
        window.removeEventListener('scrollend', once);
        settle();
      });
      setTimeout(settle, 900);          // pojistka, kdyby scrollend nedorazil
    } else {
      requestAnimationFrame(settle);
    }
  }

  /* klik na kotvu: plynule sroluj, ale nezapisuj #sekci do URL — refresh pak zůstane nahoře */
  document.querySelectorAll('a[href^="#"]').forEach(function(a){
    a.addEventListener('click', function(e){
      var id = a.getAttribute('href').slice(1);
      if(!id) return;
      var target = document.getElementById(id);
      if(!target) return;
      e.preventDefault();
      mgGoTo(target, true);
      history.replaceState(null, '', location.pathname + location.search);
    });
  });

  /* stránka přišla s #sekcí v URL: pokud sekce existuje (odkaz z jiné stránky, např.
     Antikoroze.dc.html#poptavka), sroluj k ní; jinak hash zahoď a začni nahoře.
     Tady je dorovnání nejdůležitější — při načtení je lišta ještě v plné výšce. */
  if(location.hash){
    var incoming = null;
    try { incoming = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch(err){}
    history.replaceState(null, '', location.pathname + location.search);
    if(incoming){
      requestAnimationFrame(function(){ mgGoTo(incoming, false); });
      // po dokreslení (fonty, obrázky) se pozice sekce posune — dorovnat,
      // ale jen dokud uživatel sám nezačal scrollovat
      var userScrolled = false;
      addEventListener('wheel',     function(){ userScrolled = true; }, {once:true, passive:true});
      addEventListener('touchstart',function(){ userScrolled = true; }, {once:true, passive:true});
      addEventListener('keydown',   function(){ userScrolled = true; }, {once:true});
      addEventListener('load', function(){ if(!userScrolled) mgGoTo(incoming, false); });
    } else {
      window.scrollTo({top:0, behavior:'instant'});
    }
  }

  /* style-hover -> apply inline styles on hover (faithful to design)
     Jen na zařízeních se skutečným hoverem (myš). Na dotykových displejích
     touch vyvolá mouseenter, ale mouseleave často nepřijde, dokud se
     nezaklepne jinam - tlačítko by tak po ťuknutí zůstalo "zaseknuté"
     v hover barvě (např. Napsat poptávku zůstává červené). */
  var mgHasHover = matchMedia('(hover: hover) and (pointer: fine)').matches;
  if(mgHasHover){
    document.querySelectorAll('[style-hover]').forEach(function(el){
      var base = el.getAttribute('style') || '';
      var hover = el.getAttribute('style-hover');
      el.addEventListener('mouseenter', function(){ el.setAttribute('style', base + ';' + hover); });
      el.addEventListener('mouseleave', function(){ el.setAttribute('style', base); });
    });
  } else {
    /* Bez hoveru zbývá jako odezva na ťuknutí jen :active (filter:brightness).
       Safari na iOS ho ale nespustí, dokud na dokumentu není posluchač dotyku —
       tenhle prázdný posluchač to odemkne, jinak by tlačítka na iPhonu
       nedávala při ťuknutí žádnou zpětnou vazbu. */
    document.addEventListener('touchstart', function(){}, {passive:true});
  }

  /* Celoobrazovkové mobilní menu překrývá stránku — bez zámku se obsah pod ním
     dá odscrollovat a po zavření je člověk jinde, než kde menu otevíral. */
  document.querySelectorAll('[data-mmenu]').forEach(function(d){
    d.addEventListener('toggle', function(){
      document.body.style.overflow = d.open ? 'hidden' : '';
    });
  });

  /* reveal on scroll — s pojistkou, aby obsah nikdy nezůstal skrytý */
  if (!reduce && 'IntersectionObserver' in window){
    var map = {'':'mgRevealUp','left':'mgRevealLeft','right':'mgRevealRight'};
    var items = document.querySelectorAll('[data-reveal]');
    function show(el){
      if(el.dataset.revealed) return;
      el.dataset.revealed='1';
      var dir = el.getAttribute('data-reveal');
      el.style.opacity='';
      el.style.animation = (map[dir]||'mgRevealUp') + ' .7s cubic-bezier(.22,1,.36,1) both';
    }
    items.forEach(function(el){ el.style.opacity='0'; });
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){ if(e.isIntersecting){ show(e.target); io.unobserve(e.target); } });
    }, {threshold:0, rootMargin:'0px 0px -8% 0px'});
    items.forEach(function(el){ io.observe(el); });
    /* Pojistka pro rychlý scroll a skok na kotvu: co je po 2 s na obrazovce
       a pořád skryté, rovnou zobraz.
       Dřív se takhle odemklo VŠECHNO včetně sekcí hluboko pod ohybem — ty pak
       při doscrollování jen naskočily bez animace. Pojistka proto sahá jen na
       to, co uživatel opravdu vidí; zbytek dál čeká na svůj scroll. */
    setTimeout(function(){
      items.forEach(function(el){
        if(el.dataset.revealed) return;
        var r = el.getBoundingClientRect();
        if(r.top < innerHeight && r.bottom > 0){ show(el); io.unobserve(el); }
      });
    }, 2000);
  }

  /* ---------- postupné nabíhání prvků ve skupině ----------
     [data-reveal] animuje celý blok naráz, takže dlaždice a kroky postupu
     "prostě naskočí". Tohle rozjede potomky jeden po druhém — pohyb pak
     vede oko odshora dolů místo jednoho bliknutí.

     Použití:  <div class="mg-more" data-reveal-po>  (potomci = dlaždice)
     Skrývání řeší JS, ne CSS — bez JS musí obsah zůstat vidět. */
  if (!reduce && 'IntersectionObserver' in window){
    var skupiny = document.querySelectorAll('[data-reveal-po]');
    var KROK = 0.075;      // prodleva mezi sousedy v sekundách
    var STROP = 0.6;       // u dlouhých seznamů ať se čekání nesčítá donekonečna

    skupiny.forEach(function(g){
      [].forEach.call(g.children, function(dite){ dite.style.opacity = '0'; });
    });

    function rozjed(g){
      if(g.dataset.revealedPo) return;
      g.dataset.revealedPo = '1';
      [].forEach.call(g.children, function(dite, i){
        dite.style.opacity = '';
        dite.style.animation = 'mgPoIn .55s cubic-bezier(.22,1,.36,1) both';
        dite.style.animationDelay = Math.min(i * KROK, STROP) + 's';
      });
    }

    var io3 = new IntersectionObserver(function(entries){
      entries.forEach(function(e){ if(e.isIntersecting){ rozjed(e.target); io3.unobserve(e.target); } });
    }, {threshold:0, rootMargin:'0px 0px -12% 0px'});
    skupiny.forEach(function(g){ io3.observe(g); });

    /* stejná pojistka jako u [data-reveal] — také jen na to, co je vidět */
    setTimeout(function(){
      skupiny.forEach(function(g){
        if(g.dataset.revealedPo) return;
        var r = g.getBoundingClientRect();
        if(r.top < innerHeight && r.bottom > 0){ rozjed(g); io3.unobserve(g); }
      });
    }, 2500);
  }

  /* hero lines stagger */
  if (!reduce){
    document.querySelectorAll('[data-heroline]').forEach(function(el,i){
      el.style.animation='mgHeroLine .8s cubic-bezier(.22,1,.36,1) both';
      el.style.animationDelay=(.08*i)+'s';
    });
  }

  /* count-up for statistics */
  if (!reduce && 'IntersectionObserver' in window){
    var nums = document.querySelectorAll('[data-cnum]');
    var io2 = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if(!e.isIntersecting) return;
        var el = e.target, target = parseInt(el.getAttribute('data-cnum'),10), t0=null;
        function step(ts){ if(!t0)t0=ts; var p=Math.min((ts-t0)/1100,1);
          el.textContent = Math.round(target*(1-Math.pow(1-p,3))).toString();
          if(p<1) requestAnimationFrame(step); }
        requestAnimationFrame(step); io2.unobserve(el);
      });
    }, {threshold:.5});
    nums.forEach(function(el){ io2.observe(el); });
  }

  /* --- načítání fotek s loaderem + lazy-load (šetří server u velké galerie) ---
     Do markupu stačí:  <img class="img-load" data-src="foto.jpg" alt="..."
                             style="width:100%;height:100%;object-fit:cover;">  uvnitř .img-slot
     JS sám vloží loader (logo + záblesk), fotku stáhne až když se blíží do viewportu,
     a po načtení loader plynule schová a fotku odkryje. */
  /* Kořen webu odvozený z adresy tohoto skriptu. Stránky detailu galerie leží
     v galerie/<slug>/, takže cesta 'assets/…' by z nich mířila do jejich
     vlastního adresáře a logo v loaderu by se nenačetlo. */
  var MG_BASE = (function(){
    var s = document.currentScript;
    if(!s){
      var vse = document.getElementsByTagName('script');
      for(var i = vse.length - 1; i >= 0; i--){ if(/assets\/js\/main\.js/.test(vse[i].src)){ s = vse[i]; break; } }
    }
    return (s && s.src) ? s.src.replace(/assets\/js\/main\.js.*$/, '') : '';
  })();
  var MG_LOGO = MG_BASE + 'assets/media/e50ef4c6-83f6-4ae4-a96a-efd81e74224e.png';
  function mgBuildLoader(){
    var l = document.createElement('div');
    l.className = 'mg-loader';
    l.innerHTML =
      '<div class="mg-loader__grid"></div>' +
      '<div class="mg-loader__scan"></div>' +
      '<div class="mg-logo" style="--logo:url(\'' + MG_LOGO + '\')">' +
        '<img src="' + MG_LOGO + '" alt="">' +
        '<div class="mg-logo__shine"></div>' +
      '</div>';
    return l;
  }
  function mgLoadImg(img){
    var slot = img.closest('.img-slot') || img.parentElement;
    if(slot && getComputedStyle(slot).position === 'static'){ slot.style.position = 'relative'; }
    var loader = mgBuildLoader();
    if(slot){ slot.appendChild(loader); }
    img.addEventListener('load', function(){
      img.classList.add('is-loaded');
      if(loader){ loader.classList.add('is-done'); setTimeout(function(){ loader.remove(); }, 500); }
    });
    img.addEventListener('error', function(){ if(loader){ loader.remove(); } });
    img.src = img.getAttribute('data-src');
    img.removeAttribute('data-src');
  }
  /* --- before / after posuvník (stránka Antikoroze) ---
     <div class="mg-ba" data-ba> ... <input class="mg-ba__range" type="range"> ... </div>
     Poloha se přenáší do CSS proměnné --pos, kterou čte clip-path i rukojeť. */
  document.querySelectorAll('[data-ba]').forEach(function(ba){
    var range = ba.querySelector('.mg-ba__range');
    if(!range) return;
    function sync(){ ba.style.setProperty('--pos', range.value + '%'); }
    range.addEventListener('input', sync);
    sync();
  });

  /* --- předvyplnění služby z adresy ---
     Odkaz z podstránky služby nese ?sluzba=<slug> (stejné slugy jako filtry
     galerie). Zákazník, který přijde z antikoroze, tak má rovnou vybráno,
     co chce, a nemusí to hledat znovu. Neznámý slug se ignoruje a zůstane
     výchozí "Nevím, poraďte mi". */
  (function(){
    var sel = document.querySelector('[data-sluzba-select]');
    if(!sel) return;
    var q = new URLSearchParams(location.search);
    var slug = q.get('sluzba');
    if(slug){
      var ok = [].some.call(sel.options, function(o){ return o.value === slug; });
      if(ok) sel.value = slug;
    }

    /* Příchod z kalkulačky přepravy: parametry odkud/kam/km/prepravnik/cena
       se složí do zprávy, aby zákazník nemusel psát znovu, co už zadal.
       Přepisuje se jen prázdné pole — rozepsaný text uživatele nikdy. */
    var zprava = document.querySelector('[name="zprava"]');
    var kam = q.get('kam');
    if(!zprava || zprava.value.trim() || !kam) return;

    var km = q.get('km'), cena = q.get('cena');

    /* Šipka místo předložek schválně: „z Rajhradice do Praha" by bylo
       gramaticky špatně a skloňovat názvy obcí ve frontendu nejde spolehlivě. */
    var radky = [
      'Poptávám přepravu vozidla na trase ' + (q.get('odkud') || 'Rajhradice') + ' → ' + kam + '.',
      km ? 'Vzdálenost podle kalkulačky: ' + km + ' km.' : null,
      q.get('prepravnik') ? 'Přepravník: ' + q.get('prepravnik') + '.' : null,
      cena ? 'Orientační cena z webu: ' + String(cena).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' Kč bez DPH.' : null,
      '',
      'Doplňte prosím vozidlo a termín:'
    ].filter(function(r){ return r !== null; });   // prázdný řádek musí zůstat

    zprava.value = radky.join('\n');
  })();

  /* --- poptávkový formulář bez backendu ---
     Odesílání se napojí až se serverovou částí. Do té doby formulář neodejde
     do prázdna: řekne to a nabídne telefon / e-mail. */
  document.querySelectorAll('form[data-form-todo]').forEach(function(form){
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var msg = form.querySelector('[data-form-msg]');
      if(!msg) return;
      msg.hidden = false;
      msg.innerHTML = 'Odesílání formuláře zatím není spuštěné. Napište prosím na ' +
        '<a href="mailto:info@matlgroup.cz" style="color:#D2232E;">info@matlgroup.cz</a> ' +
        'nebo zavolejte na <a href="tel:+420732760085" style="color:#D2232E;">732 760 085</a>.';
      msg.scrollIntoView({behavior: reduce ? 'auto' : 'smooth', block:'center'});
    });
  });

  /* --- slideshow postupu ---
     Kroky se dají překlikat, nebo se přepínají samy. Autoplay se rozjede až
     ve chvíli, kdy sekce doscrolluje do záběru, a zase se zastaví, jakmile
     zmizí — jinak by odběhla, než se k ní člověk dostane. */
  document.querySelectorAll('[data-slides]').forEach(function(root){
    var tabs   = [].slice.call(root.querySelectorAll('[role="tab"]'));
    var panels = [].slice.call(root.querySelectorAll('[role="tabpanel"]'));
    if(tabs.length < 2 || tabs.length !== panels.length) return;

    var dur = parseInt(root.getAttribute('data-interval'), 10) || 6000;
    root.style.setProperty('--dur', dur + 'ms');

    var i = 0, timer = null, running = false, inView = false, held = false;

    function show(n){
      i = (n + panels.length) % panels.length;
      tabs.forEach(function(t, k){
        t.setAttribute('aria-selected', k === i ? 'true' : 'false');
        t.tabIndex = k === i ? 0 : -1;
      });
      panels.forEach(function(p, k){ p.classList.toggle('is-active', k === i); });
      restartBar();
    }

    /* proužek je CSS animace — pro restart ji musíme sundat a vynutit přepočet */
    function restartBar(){
      var bar = tabs[i].querySelector('.mg-slides__bar');
      if(!bar) return;
      bar.style.animation = 'none';
      void bar.offsetWidth;
      bar.style.animation = '';
    }

    function schedule(){
      clearTimeout(timer);
      if(running && !held) timer = setTimeout(function(){ show(i + 1); schedule(); }, dur);
    }
    function play(){
      if(reduce || running) return;      // při prefers-reduced-motion se nepřepíná samo
      running = true;
      root.classList.add('is-playing');
      restartBar();
      schedule();
    }
    function stop(){
      running = false;
      root.classList.remove('is-playing', 'is-paused');
      clearTimeout(timer);
    }
    /* pozastavení pod kurzorem: odpočet i proužek se zastaví; po odjetí
       se pro jednoduchost rozjede celý interval znovu od začátku */
    function hold(on){
      held = on;
      root.classList.toggle('is-paused', on && running);
      if(on){ clearTimeout(timer); }
      else if(running){ restartBar(); schedule(); }
    }

    tabs.forEach(function(t, k){
      t.addEventListener('click', function(){ show(k); if(running) schedule(); });
    });

    /* šipky dopředu / dozadu */
    var prev = root.querySelector('[data-slide-prev]'),
        next = root.querySelector('[data-slide-next]');
    if(prev) prev.addEventListener('click', function(){ show(i - 1); if(running) schedule(); });
    if(next) next.addEventListener('click', function(){ show(i + 1); if(running) schedule(); });

    /* šipkami mezi kroky — tablist to má mít */
    root.querySelector('[role="tablist"]').addEventListener('keydown', function(e){
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if(!d) return;
      e.preventDefault();
      show(i + d);
      tabs[i].focus();
      if(running) schedule();
    });

    root.addEventListener('mouseenter', function(){ hold(true); });
    root.addEventListener('mouseleave', function(){ hold(false); });
    root.addEventListener('focusin',    function(){ hold(true); });
    root.addEventListener('focusout',   function(){ hold(false); });

    /* swipe prstem: vodorovné tažení přes stage přepne krok, svislé se nechá projít
       (jinak by se nedalo scrollovat) */
    var stage = root.querySelector('.mg-slides__stage') || root;
    var tx = 0, ty = 0, tracking = false;
    stage.addEventListener('touchstart', function(e){
      if(e.touches.length !== 1) return;
      tx = e.touches[0].clientX; ty = e.touches[0].clientY; tracking = true;
      hold(true);
    }, {passive:true});
    stage.addEventListener('touchend', function(e){
      if(!tracking) return;
      tracking = false;
      var dx = e.changedTouches[0].clientX - tx;
      var dy = e.changedTouches[0].clientY - ty;
      if(Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)){
        show(i + (dx < 0 ? 1 : -1));
      }
      /* hold(false) až nakonec: show() nesmí běžet pod drženým odpočtem a
         focus tabu tu záměrně neděláme — focusin by hned nastavil held zpět
         na true a autoplay by se po swipu už nikdy nerozjel */
      hold(false);
    }, {passive:true});
    /* přerušené gesto (příchozí hovor, systémové gesto) — jinak by zůstalo
       tracking/held viset a odpočet by se nerozeběhl */
    stage.addEventListener('touchcancel', function(){
      if(!tracking) return;
      tracking = false;
      hold(false);
    }, {passive:true});

    if('IntersectionObserver' in window){
      new IntersectionObserver(function(entries){
        entries.forEach(function(e){
          inView = e.isIntersecting;
          if(inView) play(); else stop();
        });
      }, {threshold:.4}).observe(root);
    } else {
      play();
    }
    /* na skrytém panelu nemá smysl odpočítávat */
    document.addEventListener('visibilitychange', function(){
      if(document.hidden) stop(); else if(inView) play();
    });
  });

  /* Cookie banner záměrně není implementovaný — web zatím nepoužívá nic, co by
     souhlas vyžadovalo (Umami je cookie-less). Viz AI-PLAN.md §5 bod 7:
     lištu přidat až spolu s tím, co ji reálně vyžaduje (např. Clarity, fáze 2). */

  /* --- galerie: filtry + postupné načítání ---
     Dlaždice jsou v HTML už z buildu (kvůli vyhledávačům), tady se jen
     schovávají. Stav filtrů se zapisuje do URL, aby šel výsledek poslat
     odkazem a fungovalo tlačítko zpět. */
  (function(){
    var grid = document.querySelector('[data-gallery-grid]');
    if(!grid) return;

    var KROK    = 24;                                   // kolik dlaždic přibude naráz
    var items   = [].slice.call(grid.querySelectorAll('.g-item'));
    var selects = [].slice.call(document.querySelectorAll('[data-filter]'));
    var searchEl= document.querySelector('[data-gallery-search]');
    var sortEl  = document.querySelector('[data-gallery-sort]');
    var countEl = document.querySelector('[data-gallery-count]');
    var emptyEl = document.querySelector('[data-gallery-empty]');
    var moreBtn = document.querySelector('[data-gallery-more]');
    var resets  = [].slice.call(document.querySelectorAll('[data-filter-reset]'));
    var resetVPanelu = document.querySelector('.g-side [data-filter-reset]');
    var sideEl = document.querySelector('[data-gallery-side]');
    var sideToggle = document.querySelector('[data-side-toggle]');
    var sideBadge = document.querySelector('[data-side-badge]');
    var clearBtn = document.querySelector('[data-search-clear]');
    var limit   = KROK;

    /* diakritika stranou — ať "skoda" najde Škodu */
    function bezDiakritiky(s){
      return (s || '').toLowerCase().normalize ? (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '') : (s || '').toLowerCase();
    }

    /* skupiny dlaždic (služba) se chovají jako select — hodnota je na kontejneru */
    var chipGroups = [].slice.call(document.querySelectorAll('[data-filter-chips]'));

    function stav(){
      var s = {};
      selects.forEach(function(sel){ if(sel.value) s[sel.getAttribute('data-filter')] = sel.value; });
      chipGroups.forEach(function(g){
        var v = g.getAttribute('data-value');
        if(v) s[g.getAttribute('data-filter-chips')] = v;
      });
      return s;
    }

    /* u každé dlaždice číslo, kolik realizací by po jejím zapnutí zbylo
       (ostatní filtry a hledání se do toho počítají) */
    function prepocitejDlazdice(){
      var q = dotaz();
      chipGroups.forEach(function(g){
        var klic = g.getAttribute('data-filter-chips');
        var ostatni = stav();
        delete ostatni[klic];
        [].forEach.call(g.querySelectorAll('.g-opt'), function(b){
          var v = b.getAttribute('data-value');
          var s = Object.assign({}, ostatni);
          if(v) s[klic] = v;
          var n = items.filter(function(el){ return sedi(el, s, q); }).length;
          var el = b.querySelector('[data-chip-count]');
          if(el) el.textContent = n;
          b.classList.toggle('is-empty', n === 0);
        });
      });
    }
    function dotaz(){ return searchEl ? searchEl.value.trim() : ''; }

    function sedi(el, s, q){
      var ok = Object.keys(s).every(function(k){ return el.getAttribute('data-' + k) === s[k]; });
      if(ok && q) ok = bezDiakritiky(el.getAttribute('data-hledat')).indexOf(bezDiakritiky(q)) !== -1;
      return ok;
    }

    /* řazení mění pořadí prvků v mřížce, ne jen jejich viditelnost */
    function serad(){
      var jak = sortEl ? sortEl.value : 'nej';
      var kopie = items.slice().sort(function(a, b){
        var da = a.getAttribute('data-datum') || '', db = b.getAttribute('data-datum') || '';
        if(jak === 'stare'){
          if(!da) return 1;
          if(!db) return -1;
          return da.localeCompare(db);
        }
        if(jak === 'vybrane'){
          var fa = a.getAttribute('data-featured'), fb = b.getAttribute('data-featured');
          if(fa !== fb) return fb.localeCompare(fa);
        }
        return db.localeCompare(da);
      });
      kopie.forEach(function(el){ grid.appendChild(el); });
    }

    function vykresli(){
      var s = stav(), q = dotaz(), vyhovuje = 0, zobrazeno = 0;
      items.forEach(function(el){
        if(sedi(el, s, q)){
          vyhovuje++;
          el.hidden = zobrazeno >= limit;
          if(!el.hidden) zobrazeno++;
        } else {
          el.hidden = true;
        }
      });

      var filtrovano = Object.keys(s).length > 0 || !!q;
      if(countEl){
        countEl.textContent = vyhovuje === 0 ? ''
          : (filtrovano ? 'Zobrazeno ' + zobrazeno + ' z ' + vyhovuje + ' odpovídajících realizací'
                        : 'Zobrazeno ' + zobrazeno + ' z ' + vyhovuje + ' realizací');
      }
      if(emptyEl) emptyEl.hidden = vyhovuje !== 0;
      grid.hidden = vyhovuje === 0;
      if(moreBtn) moreBtn.hidden = zobrazeno >= vyhovuje;
      if(resetVPanelu) resetVPanelu.hidden = !filtrovano;
      if(sideBadge){
        var kolik = Object.keys(s).length + (q ? 1 : 0);
        sideBadge.hidden = kolik === 0;
        sideBadge.textContent = kolik;
      }
      if(clearBtn) clearBtn.hidden = !q;
      prepocitejDlazdice();
      pripniFiltrKDlazdicim();
    }

    /* Dlaždice si berou aktuální filtr s sebou do detailu.
       Bez toho se filtr při otevření realizace tiše zahodil: návštěvník si
       vybral třeba antikorozi, otevřel jednu práci, klikl na „Další" — a
       přistál u pneuservisu. Detail si z adresy spočítá sousedy uvnitř výběru
       a stejný filtr použije i pro návrat do galerie. */
    function pripniFiltrKDlazdicim(){
      var qs = location.search;   // doUrl() sem právě zapsal stav filtrů
      items.forEach(function(el){
        var zaklad = el.getAttribute('href').split('?')[0];
        el.setAttribute('href', zaklad + qs);
      });
    }

    /* Po zúžení filtru se výsledky posunou do záběru.
       Bez toho zůstane odscrollovaný uživatel viset v místě, kde po zúžení
       výběru žádné dlaždice nejsou — stránka se zkrátí, scroll se ořízne
       a on kouká do prázdna nad patičkou. Volá se jen při ZMĚNĚ filtru,
       ne při psaní do hledání (to by mu skákalo pod rukama) a ne při
       „načíst další" (tam se přidává dolů, kde uživatel právě je). */
    var mainEl = document.querySelector('.g-main');
    function ukazVysledky(){
      if(!mainEl) return;
      var top = mainEl.getBoundingClientRect().top;
      if(top >= 90) return;                       // výsledky jsou vidět, nehýbat
      var cil = window.scrollY + top - 100;       // kousek pod zmenšenou lištou
      /* Skok, ne plynulý posun. Během plynulého scrollu se dopočítávají
         rozměry mizejících a objevujících se dlaždic a prohlížeč do toho
         zasahuje vlastním dorovnáváním — výsledek pak skončí jinde.
         Instant je tu i správnější pocitově: výsledky se mění naráz. */
      window.scrollTo({ top: Math.max(0, cil), behavior: 'instant' });
    }

    /* filtry v adrese: galerie.html?sluzba=antikoroze&znacka=Škoda */
    function doUrl(){
      var s = stav();
      if(dotaz()) s.q = dotaz();
      if(sortEl && sortEl.value !== 'nej') s.razeni = sortEl.value;
      var q = new URLSearchParams(s).toString();
      history.replaceState(null, '', location.pathname + (q ? '?' + q : ''));
    }
    function zUrl(){
      var q = new URLSearchParams(location.search);
      selects.forEach(function(sel){
        var v = q.get(sel.getAttribute('data-filter'));
        if(v && [].some.call(sel.options, function(o){ return o.value === v; })) sel.value = v;
      });
      chipGroups.forEach(function(g){
        var v = q.get(g.getAttribute('data-filter-chips'));
        var b = v && g.querySelector('.g-opt[data-value="' + CSS.escape(v) + '"]');
        if(!b) return;
        g.setAttribute('data-value', v);
        [].forEach.call(g.querySelectorAll('.g-opt'), function(x){
          var on = x === b;
          x.classList.toggle('is-on', on);
          x.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
      });
      if(searchEl && q.get('q')) searchEl.value = q.get('q');
      var r = q.get('razeni');
      if(sortEl && r && [].some.call(sortEl.options, function(o){ return o.value === r; })) sortEl.value = r;
    }

    selects.forEach(function(sel){
      sel.addEventListener('change', function(){ limit = KROK; doUrl(); vykresli(); ukazVysledky(); });
    });
    if(searchEl){
      var t = null;
      searchEl.addEventListener('input', function(){
        clearTimeout(t);                       // psaní se nevyhodnocuje po každém písmenu
        t = setTimeout(function(){ limit = KROK; doUrl(); vykresli(); }, 180);
      });
      searchEl.addEventListener('keydown', function(e){ if(e.key === 'Enter') e.preventDefault(); });
    }
    if(sortEl) sortEl.addEventListener('change', function(){ serad(); doUrl(); vykresli(); });

    chipGroups.forEach(function(g){
      g.addEventListener('click', function(e){
        var b = e.target.closest('.g-opt');
        if(!b || !g.contains(b)) return;
        g.setAttribute('data-value', b.getAttribute('data-value'));
        [].forEach.call(g.querySelectorAll('.g-opt'), function(x){
          var on = x === b;
          x.classList.toggle('is-on', on);
          x.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        limit = KROK; doUrl(); vykresli(); ukazVysledky();
      });
    });

    /* na úzké obrazovce je panel sbalený pod tlačítkem */
    if(sideToggle && sideEl) sideToggle.addEventListener('click', function(){
      var open = sideEl.classList.toggle('is-open');
      sideToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    if(clearBtn) clearBtn.addEventListener('click', function(){
      searchEl.value = '';
      limit = KROK; doUrl(); vykresli();
      searchEl.focus();
    });

    resets.forEach(function(b){
      b.addEventListener('click', function(){
        selects.forEach(function(sel){ sel.value = ''; });
        chipGroups.forEach(function(g){
          g.setAttribute('data-value', '');
          [].forEach.call(g.querySelectorAll('.g-opt'), function(x){
            var on = x.getAttribute('data-value') === '';
            x.classList.toggle('is-on', on);
            x.setAttribute('aria-pressed', on ? 'true' : 'false');
          });
        });
        if(searchEl) searchEl.value = '';
        limit = KROK; doUrl(); vykresli();
        grid.scrollIntoView({behavior: reduce ? 'auto' : 'smooth', block:'start'});
      });
    });
    if(moreBtn) moreBtn.addEventListener('click', function(){ limit += KROK; vykresli(); });

    zUrl();
    serad();
    vykresli();
  })();

  var lazyImgs = document.querySelectorAll('img.img-load[data-src]');
  if(lazyImgs.length){
    if('IntersectionObserver' in window){
      var ioImg = new IntersectionObserver(function(entries){
        entries.forEach(function(e){ if(e.isIntersecting){ mgLoadImg(e.target); ioImg.unobserve(e.target); } });
      }, {rootMargin:'250px 0px'});   // začni stahovat ~250px před vstupem do view
      lazyImgs.forEach(function(img){ ioImg.observe(img); });
    } else {
      lazyImgs.forEach(mgLoadImg);   // starý prohlížeč: načti rovnou
    }
  }
})();
