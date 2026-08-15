import { vyzadujPrihlaseni } from '@/lib/dal';
import { odhlas } from '../akce';

/* Sekce, které panel bude obsluhovat. `hotovo: false` se vypíše jako
   nedostupná položka s poznámkou — na ukázce klientovi je tak vidět rozsah
   a zároveň nic neslibuje odkaz, který nikam nevede. */
const SEKCE = [
  { href: '/admin', text: 'Přehled', hotovo: true },
  { href: '/admin/galerie', text: 'Galerie', hotovo: false },
  { href: '/admin/poptavky', text: 'Poptávky', hotovo: false },
  { href: '/admin/ceniky', text: 'Ceníky a FAQ', hotovo: false },
] as const;

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  /* Skutečná kontrola přihlášení. Proxy se dívá jen na cookie, protože běží
     i na přednačítaných routech — viz src/proxy.ts. */
  const uzivatel = await vyzadujPrihlaseni();

  return (
    <div className="mga">
      <aside className="mga__bok">
        <a className="mga__znacka" href="/">
          <img src="/assets/media/favicon.svg" alt="" width={24} height={24} />
          Matl Automotive
        </a>

        <nav className="mga__nav" aria-label="Sekce správy">
          {SEKCE.map((s) =>
            s.hotovo ? (
              <a key={s.href} className="mga__odkaz" href={s.href}>
                {s.text}
              </a>
            ) : (
              <span key={s.href} className="mga__odkaz mga__odkaz--chysta">
                {s.text} <span>připravuje se</span>
              </span>
            )
          )}
        </nav>

        <div className="mga__pata">
          <span>
            <strong>{uzivatel.jmeno}</strong>
            {uzivatel.email}
          </span>
          {/* Odhlášení je POST přes server akci, ne odkaz — GET by šlo spustit
              cizím obrázkem na jiné stránce a uživatele nečekaně odhlásit. */}
          <form action={odhlas}>
            <button className="mga__odhlasit" type="submit">
              Odhlásit se
            </button>
          </form>
        </div>
      </aside>

      <main className="mga__obsah">{children}</main>
    </div>
  );
}
