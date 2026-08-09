/* ============================================================
   SDÍLENÁ SEKCE „JAK TO PROBÍHÁ" (slideshow kroků)

   Tohle je jediné místo, kde existuje markup slideshow postupu.
   Podstránka služby ho NEPÍŠE ZNOVU — jen si do tools/pages.js
   doplní data:

       'Preprava.dc.html': {
         ...,
         postup: {
           label: 'JAK TO PROBÍHÁ',
           h2: 'Od telefonu po předání',
           interval: 9000,               // volitelné, výchozí 9000 ms
           kroky: [
             { h: 'Ozvete se', t: 'Zavoláte nebo pošlete poptávku…' },
             { h: 'Naložíme',  t: '…', foto: 'assets/media/xy.jpg', alt: 'Nakládka' },
           ]
         }
       }

   a do stránky vloží značky:

       <!-- MG:POSTUP -->
       <!-- /MG:POSTUP -->

   Chování (překlikávání, autoplay po doscrollování, pauza pod kurzorem,
   swipe, klávesnice) obsluhuje [data-slides] v assets/js/main.js — je
   obecné, na obsahu nezávislé. Vzhled řeší .mg-slides v site.css.

   Kroky bez fotky dostanou obří ducha čísla kroku, takže sekce vypadá
   hotově i předtím, než klient dodá fotodokumentaci.
   ============================================================ */

const esc = s => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const dvojciferne = n => String(n).padStart(2, '0');

/* base je '../../' u stránek v podadresáři, jinak '' */
function media(krok, cislo, base) {
  if (krok.foto) {
    return `<img class="img-load" data-src="${base}${esc(krok.foto)}" alt="${esc(krok.alt || krok.h)}">`;
  }
  return `<!-- TODO-FOTO: doplnit fotku kroku, pak zmizí zástupné číslo -->
            <span class="mg-slides__ph">${cislo}</span>`;
}

function postup(cfg, base = '') {
  if (!cfg || !Array.isArray(cfg.kroky) || cfg.kroky.length < 2) {
    throw new Error('slides.postup: potřebuju aspoň dva kroky');
  }

  const kroky = cfg.kroky;
  const celkem = dvojciferne(kroky.length);
  const id = cfg.id || 'krok';

  const panely = kroky.map((k, n) => {
    const c = dvojciferne(n + 1);
    return `        <div class="mg-slides__slide${n === 0 ? ' is-active' : ''}" role="tabpanel" id="${id}-panel-${c}" aria-labelledby="${id}-tab-${c}">
          <div class="mg-slides__media">
            ${media(k, c, base)}
          </div>
          <div class="mg-slides__body">
            <span class="mg-slides__kicker">KROK ${c} / ${celkem}</span>
            <h3 class="mg-slides__h">${esc(k.h)}</h3>
            <span class="mg-slides__rule"></span>
            <p class="mg-slides__t">${esc(k.t)}</p>
          </div>
        </div>`;
  }).join('\n');

  const zalozky = kroky.map((k, n) => {
    const c = dvojciferne(n + 1);
    const prvni = n === 0;
    return `        <button class="mg-slides__tab" type="button" role="tab" id="${id}-tab-${c}"
                aria-controls="${id}-panel-${c}" aria-selected="${prvni}" tabindex="${prvni ? 0 : -1}">
          <span class="mg-slides__tabn">${c}</span>
          <span class="mg-slides__tabh">${esc(k.zalozka || k.h)}</span>
          <span class="mg-slides__bar"></span>
        </button>`;
  }).join('\n');

  const interval = cfg.interval || 9000;

  return `<section class="mg-sec${cfg.sekceClass ? ' ' + cfg.sekceClass : ''}"${cfg.kotva ? ` id="${cfg.kotva}"` : ''}>
  <div class="mg-wrap" data-reveal="">
    <span class="mg-sec__label">${esc(cfg.label || 'JAK TO PROBÍHÁ')}</span>
    <h2 class="mg-sec__h2">${esc(cfg.h2)}</h2>${cfg.perex ? `
    <div class="mg-prose" style="margin-bottom:40px;"><p>${esc(cfg.perex)}</p></div>` : ''}
    <div class="mg-slides" data-slides="" data-interval="${interval}" style="--kroku:${kroky.length};">
      <div class="mg-slides__stage">
${panely}
      </div>
      <div class="mg-slides__tabs" role="tablist" aria-label="Kroky postupu" style="--kroku:${kroky.length};">
${zalozky}
      </div>
    </div>
  </div>
</section>`;
}

module.exports = { postup };
