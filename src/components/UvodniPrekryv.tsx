'use client';

import { useEffect, useState } from 'react';

/* Úvodní překryv — piktogram M se nakreslí tahem.
   Přenesené z tools/partials.js (blok MG:LOADER): 1,05 s kreslení,
   jen jednou za návštěvu, pojistka i bez JS.

   POZOR NA ZPŮSOB SKRÝVÁNÍ — tady byla chyba, která se projevila až později.
   Původně skript volal el.remove() na tenhle <div>. Jenže ten <div> vyrenderoval
   React, takže při prvním překreslení stránky (stačilo, aby jiná komponenta
   změnila stav) React sáhl na uzel, který v DOMu už nebyl, a spadl na
   „NotFoundError: removeChild / insertBefore". Odstranit uzel proto musí
   React sám — přes stav, ne imperativně.

   Opakovaná návštěva: skript v <head> nastaví na <html> atribut data-mg-uvod
   a CSS překryv schová ještě před prvním vykreslením. Sahá se přitom jen na
   <html>, který React needituje — do vlastních uzlů se před hydratací
   zasahovat nesmí. */

const PIKTOGRAM_D =
  'M129.36,116.96h-22.21s13.26-45.16,13.26-45.16l-38.26,35.86-9.6,9.34-18.05-.03,7.8-58.18-11.25,11.27-22.59,23.1-21.4,21.77c-.53.54-1.98,2.05-1.98,2.05l-5.07-.03v-24.18s6.8-7.05,6.8-7.05l25.21-25.61,37.33-37.81L91.38,0l-13.1,87.91,11.88-11.27,14.5-13.95,14.24-13.7,10.41-9.93,10.16-9.77,18.04-.12';

/** Skript do <head> — musí běžet před prvním vykreslením, jinak by překryv
    na druhé stránce v pořadí probliknul. */
export const SKRIPT_HLAVICKA = `
(function(){
  try{
    if(sessionStorage.getItem('mg-uvod')){
      document.documentElement.setAttribute('data-mg-uvod','hotovo');
    } else {
      sessionStorage.setItem('mg-uvod','1');
    }
  }catch(e){}
})();
`;

export default function UvodniPrekryv() {
  const [pryc, setPryc] = useState(false);
  const [odchazi, setOdchazi] = useState(false);

  useEffect(() => {
    /* opakovaná návštěva — atribut nastavil skript v <head> ještě před
       vykreslením, takže překryv nikdy nebyl vidět a jen se uklidí */
    if (document.documentElement.getAttribute('data-mg-uvod') === 'hotovo') {
      setPryc(true);
      return;
    }

    let klid = false;
    try {
      klid = matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch {
      /* matchMedia nemusí být k dispozici — pak jedeme normální variantu */
    }

    /* minimum, aby animace neproblikla: stránka se načte pod 200 ms,
       bez něj by piktogram nestihl ani začít */
    const zacatek = setTimeout(() => setOdchazi(true), klid ? 200 : 1150);
    const konec = setTimeout(() => setPryc(true), (klid ? 200 : 1150) + 500);
    return () => {
      clearTimeout(zacatek);
      clearTimeout(konec);
    };
  }, []);

  if (pryc) return null;

  return (
    <div
      className={`mg-pageload${odchazi ? ' is-done' : ''}`}
      data-pageload=""
      role="presentation"
      aria-hidden="true"
    >
      <svg
        className="mg-pageload__m"
        viewBox="0 0 157.52 117"
        xmlns="http://www.w3.org/2000/svg"
        focusable="false"
      >
        <path className="mg-pageload__p" pathLength="1" d={PIKTOGRAM_D} />
      </svg>
    </div>
  );
}
