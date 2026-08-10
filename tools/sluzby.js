/* ============================================================
   Registr služeb — JEDINÝ zdroj pravdy o tom, které služby existují,
   v jakém jsou pořadí a která už má hotovou podstránku.

   Dřív byl blok „další služby" napsaný ručně v každé podstránce, takže
   po vzniku nové stránky se muselo na šesti místech přepsat
   „PŘIPRAVUJEME" na odkaz — a když se na jedno zapomnělo, web přestal
   působit jako jeden celek. Teď se generuje z tohohle seznamu.

   Přidáváš službu? Uprav POŘADÍ tady, přidej stránku do pages.js
   a do gallery.js → SLUZBA_URL. Pak spusť: node tools/build.js
   ============================================================ */

const SLUZBY = [
  { n: '01', h: 'Antikoroze',          slug: 'antikoroze',          file: 'Antikoroze.dc.html' },
  { n: '02', h: 'Nákup a prodej',      slug: 'nakup-a-prodej',      file: 'NakupProdej.dc.html' },
  { n: '03', h: 'Čištění a detailing', slug: 'cisteni-a-detailing', file: 'Cisteni.dc.html' },
  { n: '04', h: 'Fólie a polepy',      slug: 'folie-a-polepy',      file: 'Folie.dc.html' },
  { n: '05', h: 'Přeprava vozidel',    slug: 'preprava-vozidel',    file: 'Preprava.dc.html' },
  { n: '06', h: 'Pneuservis',          slug: 'pneuservis',          file: 'Pneuservis.dc.html' },
];

const esc = s => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* Blok „Co pro vás ještě uděláme“ na konci podstránky služby.
   Světlá sekce schválně — odděluje tmavé CTA od tmavé patičky (CLAUDE.md §1.3).
   `aktivni` je slug stránky, na které blok stojí; ta se nevykreslí jako odkaz. */
function dalsi(aktivni, base = ''){
  const polozky = SLUZBY.map(s => {
    if(s.slug === aktivni){
      return `      <span class="mg-more__i mg-more__i--current" aria-current="page">
        <span class="mg-more__n">${s.n}</span><span class="mg-more__h">${esc(s.h)}</span><span class="mg-more__a">PRÁVĚ ČTETE</span>
      </span>`;
    }
    /* stránka, která ještě nevznikla, vede na rozcestník a je ztlumená —
       nikdy nesmí vzniknout odkaz na neexistující soubor */
    if(!s.file){
      return `      <a class="mg-more__i" href="${base}index.html#sluzby-g" aria-disabled="true">
        <span class="mg-more__n">${s.n}</span><span class="mg-more__h">${esc(s.h)}</span><span class="mg-more__a">PŘIPRAVUJEME</span>
      </a>`;
    }
    return `      <a class="mg-more__i" href="${base}${s.file}">
        <span class="mg-more__n">${s.n}</span><span class="mg-more__h">${esc(s.h)}</span><span class="mg-more__a">ZOBRAZIT →</span>
      </a>`;
  }).join('\n');

  return `<section class="mg-sec" style="padding-top:56px;padding-bottom:64px;">
  <div class="mg-wrap" data-reveal="">
    <span class="mg-sec__label">VŠECHNY SLUŽBY</span>
    <h2 class="mg-sec__h2" style="margin-bottom:26px;">Co pro vás ještě uděláme</h2>
    <div class="mg-more" data-reveal-po="">
${polozky}
    </div>
  </div>
</section>`;
}

module.exports = { SLUZBY, dalsi };
