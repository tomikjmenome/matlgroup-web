import { redirect } from 'next/navigation';

import { verifySession } from '@/lib/dal';
import ZmenaHeslaFormular from './ZmenaHeslaFormular';

export const metadata = { title: 'Změna hesla' };

export default async function ZmenaHesla() {
  /* Schválně `verifySession`, ne `vyzadujPrihlaseni` — ta posílá uživatele
     s mustChangePassword sem, takže by vzniklo přesměrování do kruhu. */
  const uzivatel = await verifySession();
  if (!uzivatel) redirect('/admin/login');

  const prvni = uzivatel.mustChangePassword;

  return (
    <main className="mga-login">
      <span className="mga-login__akcent" aria-hidden="true" />

      <div className="mga-login__karta">
        <h1 className="mga-login__h">{prvni ? 'Nastavte si vlastní heslo' : 'Změna hesla'}</h1>
        <p className="mga-login__lead">
          {prvni
            ? 'Přihlásili jste se heslem, které vám bylo vygenerováno. Než budete pokračovat, zvolte si prosím vlastní — aspoň 12 znaků.'
            : `Přihlášen jako ${uzivatel.email}.`}
        </p>

        <ZmenaHeslaFormular />
      </div>
    </main>
  );
}
