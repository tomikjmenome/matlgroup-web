'use client';

import { useId, useState } from 'react';

/* Pole s heslem a přepínačem viditelnosti.

   Oko se nezavírá výměnou ikony za jinou — to by cvaklo. Zavírá se víčkem:
   přes oko sjede maska shora dolů, takže z tvaru zůstane jen spodní oblouk
   a ten vypadá přesně jako zavřené oko. Zornička se přitom ztratí.

   První verze místo toho celé oko svisle stlačila a přeškrtla ho; ze zmáčknuté
   mandle se stala čárka a ikona přestala být poznat. Maska drží tvar
   nedotčený a hýbe se jen víčko.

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

  /* Na stránce změny hesla jsou tři taková pole a každé má vlastní masku.
     Se sdíleným id by všechna tři sáhla na tu první a víčka by se hýbala
     společně. */
  /* useId vrací id s oddělovači (React 18 dvojtečky, React 19 francouzské
     uvozovky) — v url(#…) by je prohlížeč nepřečetl, takže ven se vším,
     co není písmeno nebo číslice. */
  const maska = `oko-vicko-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;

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
            <defs>
              <mask id={maska}>
                {/* bílá pouští skrz, černá schovává */}
                <rect x="0" y="0" width="24" height="24" fill="#fff" />
                <rect
                  className="mga-oko__vicko"
                  x="-2"
                  y="-24"
                  width="28"
                  height="24"
                  fill="#000"
                />
              </mask>
            </defs>

            <g mask={`url(#${maska})`}>
              <path
                className="mga-oko__tvar"
                d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z"
              />
              <circle className="mga-oko__zornice" cx="12" cy="12" r="3.1" />
            </g>
          </svg>
        </button>
      </div>
    </div>
  );
}
