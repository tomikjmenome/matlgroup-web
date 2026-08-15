import { redirect } from 'next/navigation';

import { verifySession } from '@/lib/dal';
import PrihlasovaciFormular from './PrihlasovaciFormular';

export const metadata = { title: 'Přihlášení' };

/* searchParams je od Next 15 Promise — bez await by z něj vypadl objekt
   Promise a `dal` by se tiše ztratilo. */
export default async function Prihlaseni({
  searchParams,
}: {
  searchParams: Promise<{ dal?: string }>;
}) {
  const uzivatel = await verifySession();
  if (uzivatel) redirect(uzivatel.mustChangePassword ? '/admin/zmena-hesla' : '/admin');

  const { dal } = await searchParams;

  return (
    <main className="mga-login">
      <span className="mga-login__akcent" aria-hidden="true" />

      <div className="mga-login__karta">
        {/* eslint-disable-next-line @next/next/no-img-element --
            piktogram je SVG z /public, next/image by ho jen zbytečně
            protáhl optimalizací */}
        <img className="mga-login__znacka" src="/assets/media/favicon.svg" alt="" width={56} />

        <h1 className="mga-login__h">Správa webu</h1>
        <p className="mga-login__lead">Matl Automotive Group</p>

        <PrihlasovaciFormular dal={dal} />
      </div>
    </main>
  );
}
