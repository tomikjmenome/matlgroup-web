'use client';

import { useActionState } from 'react';

import { zmenHeslo, type StavFormulare } from '../akce';

const VYCHOZI: StavFormulare = {};

export default function ZmenaHeslaFormular() {
  const [stav, akce, ceka] = useActionState(zmenHeslo, VYCHOZI);

  return (
    <form className="mg-form" action={akce}>
      {stav.chyba && (
        <p className="mga-chyba mg-form__row--full" role="alert" aria-live="polite">
          {stav.chyba}
        </p>
      )}

      <div className="mg-field mg-form__row--full">
        <label htmlFor="h-stare">Stávající heslo</label>
        <input
          id="h-stare"
          name="stare"
          type="password"
          autoComplete="current-password"
          required
          autoFocus
        />
      </div>

      <div className="mg-field mg-form__row--full">
        <label htmlFor="h-nove">Nové heslo</label>
        <input
          id="h-nove"
          name="nove"
          type="password"
          autoComplete="new-password"
          minLength={12}
          required
        />
      </div>

      <div className="mg-field mg-form__row--full">
        <label htmlFor="h-znovu">Nové heslo ještě jednou</label>
        <input
          id="h-znovu"
          name="znovu"
          type="password"
          autoComplete="new-password"
          minLength={12}
          required
        />
      </div>

      <button
        className="mg-btn mg-btn--red mg-btn--block mg-form__row--full"
        type="submit"
        disabled={ceka}
      >
        <span>{ceka ? 'Ukládám…' : 'Uložit nové heslo'}</span>
      </button>
    </form>
  );
}
