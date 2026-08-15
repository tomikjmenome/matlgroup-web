'use client';

import { useState } from 'react';

/* Pole s heslem a přepínačem viditelnosti.

   Oko se nezavírá výměnou ikony za jinou — to by cvaklo. Zavírá se pohybem:
   celé oko se svisle stlačí (jako víčko), zornička zmizí a přes ni se
   nakreslí škrtnutí. Kreslení jede přes `pathLength="1"` a stroke-dashoffset,
   stejným trikem jako piktogram M v úvodním překryvu.

   Vzhled pole zůstává z .mg-field v site.css, přidává se jen tlačítko. */

type Props = {
  id: string;
  name: string;
  popisek: string;
  autoComplete: 'current-password' | 'new-password';
  minLength?: number;
  autoFocus?: boolean;
};

export default function PoleHeslo({
  id,
  name,
  popisek,
  autoComplete,
  minLength,
  autoFocus,
}: Props) {
  const [vidno, setVidno] = useState(false);

  return (
    <div className="mg-field mg-form__row--full">
      <label htmlFor={id}>{popisek}</label>

      <div className="mga-heslo">
        <input
          id={id}
          name={name}
          type={vidno ? 'text' : 'password'}
          autoComplete={autoComplete}
          minLength={minLength}
          required
          autoFocus={autoFocus}
        />

        {/* type="button" je nutný — uvnitř formuláře by výchozí submit
            odeslal přihlášení při každém kliknutí na oko */}
        <button
          type="button"
          className={`mga-oko${vidno ? ' je-videt' : ''}`}
          onClick={() => setVidno((v) => !v)}
          aria-label={vidno ? 'Skrýt heslo' : 'Zobrazit heslo'}
          aria-pressed={vidno}
          aria-controls={id}
        >
          <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
            <g className="mga-oko__vicko">
              <path
                className="mga-oko__tvar"
                d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z"
              />
              <circle className="mga-oko__zornice" cx="12" cy="12" r="3.1" />
            </g>
            <path className="mga-oko__skrt" pathLength="1" d="M4 20 20 4" />
          </svg>
        </button>
      </div>
    </div>
  );
}
