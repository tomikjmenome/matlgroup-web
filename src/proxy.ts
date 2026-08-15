import { NextResponse, type NextRequest } from 'next/server';

/* ============================================================
   Proxy — v Next 16 se tomu dřív říkalo middleware (přejmenováno
   ve verzi 16, funkce je stejná).

   POZOR, tohle NENÍ autorizace. Běží na každém requestu včetně
   přednačítaných routů, takže tu smí být jen pohled do cookie —
   žádný dotaz do databáze. Skutečnou kontrolu dělá src/lib/dal.ts
   (`vyzadujPrihlaseni`) co nejblíž datům, jak žádá dokumentace Next.

   Cena za nedodržení: session smazaná v DB by tady pořád vypadala
   jako platná, protože cookie o smazání neví.
   ============================================================ */

const COOKIE = 'mg_session';

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  /* Login a změna hesla musí zůstat dostupné i bez session, jinak by
     se na ně nikdo nedostal a vzniklo by přesměrování do kruhu. */
  if (pathname === '/admin/login' || pathname === '/admin/zmena-hesla') {
    return NextResponse.next();
  }

  if (pathname.startsWith('/admin')) {
    const maCookie = !!request.cookies.get(COOKIE)?.value;

    if (!maCookie) {
      const cil = new URL('/admin/login', request.url);
      /* Kam se vrátit po přihlášení. Ukládá se jen cesta, ne celá URL —
         s celou URL by šlo podstrčit přesměrování na cizí web. */
      cil.searchParams.set('dal', pathname);
      return NextResponse.redirect(cil);
    }
  }

  return NextResponse.next();
}

export const config = {
  /* Jen admin. Veřejný web nemá důvod přes proxy chodit — každý request
     navíc by ho jen zdržoval. */
  matcher: ['/admin/:path*'],
};
