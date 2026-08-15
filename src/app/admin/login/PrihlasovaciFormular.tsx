'use client';

import { useActionState, useState } from 'react';

import { prihlas, type StavFormulare } from '../akce';

const VYCHOZI: StavFormulare = {};

export default function PrihlasovaciFormular({ dal }: { dal?: string }) {
  const [stav, akce, ceka] = useActionState(prihlas, VYCHOZI);

  /* Řízené pole schválně: React po doběhnutí akce formulář vyresetuje, takže
     neřízený input by se po chybné hlášce vyprázdnil a e-mail by se musel psát
     znovu. Heslo se naopak smazat má. */
  const [email, setEmail] = useState('');

  return (
    <form className="mg-form" action={akce}>
      {/* aria-live: hlášku musí oznámit i odečítač obrazovky, ne jen ukázat */}
      {stav.chyba && (
        <p className="mga-chyba mg-form__row--full" role="alert" aria-live="polite">
          {stav.chyba}
        </p>
      )}

      {dal && <input type="hidden" name="dal" value={dal} />}

      <div className="mg-field mg-form__row--full">
        <label htmlFor="a-email">E-mail</label>
        <input
          id="a-email"
          name="email"
          type="email"
          autoComplete="username"
          inputMode="email"
          required
          autoFocus
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>

      <div className="mg-field mg-form__row--full">
        <label htmlFor="a-heslo">Heslo</label>
        <input
          id="a-heslo"
          name="heslo"
          type="password"
          autoComplete="current-password"
          required
        />
      </div>

      {/* Tlačítko musí být přímý potomek .mg-form (grid) — zabalené do <div>
          by se roztáhl jen ten obal a mg-btn--block by neměl co vyplnit. */}
      <button
        className="mg-btn mg-btn--red mg-btn--block mg-form__row--full"
        type="submit"
        disabled={ceka}
      >
        <span>{ceka ? 'Přihlašuji…' : 'Přihlásit se'}</span>
      </button>
    </form>
  );
}
