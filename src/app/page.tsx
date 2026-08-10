import type { Metadata } from 'next';
import { HOMEPAGE_HTML } from '@/lib/domu-html';

/* Homepage.

   Obsah je vložený jako HTML, ne JSX — důvod je popsaný v src/lib/domu-html.ts.
   Stránka nemá <Stranka>: navigace i patička jsou uvnitř [data-desktop]
   a [data-mobile] wrapperů, které přepínají celou desktopovou a mobilní
   verzi naráz (main.css). Podstránky to řeší jinak, přes mg-only-d / mg-only-m.

   Řetězec je konstanta z repa, nic v něm nepochází od uživatele — vložení
   přes dangerouslySetInnerHTML je tu bezpečné. Server i klient renderují
   totéž, takže hydratace sedí; main.js do markupu sahá až po ní. */

export const metadata: Metadata = {
  title: 'Matl Automotive Group — vše pro vaše auto na jednom místě | Rajhradice u Brna',
  description:
    'Antikoroze, nákup a prodej vozidel, čištění a detailing, fólie a polepy, přeprava vozidel i pneuservis. Rodinná dílna v Rajhradicích u Brna — jednáte přímo s majitelem.',
  alternates: { canonical: '/' },
};

export default function Domu() {
  return <div dangerouslySetInnerHTML={{ __html: HOMEPAGE_HTML }} />;
}
