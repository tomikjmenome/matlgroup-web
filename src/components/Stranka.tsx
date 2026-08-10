import { Navigace, NavigaceMobil, type Odkaz } from './Navigace';
import { Paticka, PatickaMobil } from './Paticka';
import { poptavkaUrl } from '@/lib/sluzby';

/* Obal stránky — navigace nahoře, patička dole. Nahrazuje bloky MG:NAV,
   MG:NAVM, MG:FOOTER a MG:FOOTERM ze statické verze.

   Navigace se liší stránku od stránky (odkazy míří na sekce té konkrétní
   stránky), proto je to prop a ne součást layoutu. */
export default function Stranka({
  odkazy,
  odkazyMobil,
  children,
}: {
  odkazy: Odkaz[];
  /** mobilní menu má jiné pořadí a navíc galerii; když se nepředá, použije se desktopové */
  odkazyMobil?: Odkaz[];
  children: React.ReactNode;
}) {
  return (
    <>
      <Navigace odkazy={odkazy} />
      <NavigaceMobil odkazy={odkazyMobil ?? odkazy} />
      {children}
      <Paticka />
      <PatickaMobil />
    </>
  );
}

/* Navigace podstránky služby — pořadí kopíruje pořadí sekcí na stránce
   (CLAUDE.md §1.4). `sekce` jsou dvojice [popisek, kotva]. */
export function navSluzby(
  slug: string,
  sekce: [string, string][]
): { odkazy: Odkaz[]; odkazyMobil: Odkaz[] } {
  const stred: Odkaz[] = sekce.map(([text, kotva]) => ({ text, href: `#${kotva}` }));
  const poptavka: Odkaz = { text: 'Poptávka', href: poptavkaUrl(slug) };

  return {
    odkazy: [
      { text: '← Všechny služby', href: '/#sluzby-g', nahoru: true },
      ...stred,
      poptavka,
    ],
    odkazyMobil: [
      ...stred,
      poptavka,
      { text: 'Galerie', href: '/galerie' },
      { text: '← Všechny služby', href: '/#sluzby-m', nahoru: true },
    ],
  };
}
