'use client';

import { useActionState } from 'react';

import PoleHeslo from '../PoleHeslo';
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

      <PoleHeslo
        id="h-stare"
        name="stare"
        popisek="Stávající heslo"
        autoComplete="current-password"
        autoFocus
      />
      <PoleHeslo
        id="h-nove"
        name="nove"
        popisek="Nové heslo"
        autoComplete="new-password"
        minLength={12}
      />
      <PoleHeslo
        id="h-znovu"
        name="znovu"
        popisek="Nové heslo ještě jednou"
        autoComplete="new-password"
        minLength={12}
      />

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
