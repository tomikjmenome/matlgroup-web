'use client';

import { useState } from 'react';

import { smazRealizaci } from '../akce';

/* Mazání na dva kroky, ne přes `confirm()`. Nativní dialog vytrhne správce
   ze stránky a na mobilu vypadá jako chyba prohlížeče; potvrzení na místě
   je klidnější a jde z něj couvnout. */
export default function SmazatRealizaci({ id, titulek }: { id: number; titulek: string }) {
  const [ptaSe, setPtaSe] = useState(false);

  if (!ptaSe) {
    return (
      <button className="mga-smazat" type="button" onClick={() => setPtaSe(true)}>
        Smazat realizaci
      </button>
    );
  }

  return (
    <div className="mga-smazat__potvrz" role="alertdialog" aria-label="Potvrzení smazání">
      <p>
        Opravdu smazat <strong>{titulek}</strong>? Zmizí i z webu a nejde to vrátit.
      </p>
      <div className="mga-smazat__tlacitka">
        <form action={smazRealizaci}>
          <input type="hidden" name="id" value={id} />
          <button className="mg-btn mg-btn--red mg-btn--md" type="submit">
            <span>Ano, smazat</span>
          </button>
        </form>
        {/* --dark, ne --ghost: ghost je průhledné tlačítko pro tmavé sekce
            a na světle růžovém potvrzení není skoro vidět */}
        <button className="mg-btn mg-btn--dark mg-btn--md" type="button" onClick={() => setPtaSe(false)}>
          <span>Nechat být</span>
        </button>
      </div>
    </div>
  );
}
