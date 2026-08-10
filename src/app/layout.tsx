import type { Metadata } from 'next';
import Script from 'next/script';
import UvodniPrekryv, { SKRIPT_HLAVICKA } from '@/components/UvodniPrekryv';

/* Styly zůstávají tak, jak jsou — servírují se z public/assets/css a linkují
   se sem. Je to schválně: CSS uvnitř používá relativní url("../media/…"),
   které z /assets/css/ sedí, a soubory tak zůstávají bajt v bajt stejné jako
   na statické verzi. Až se design ustálí, dá se to přesypat do bundleru.
   Tailwind podle AI-PLAN.md přijde až na admin panel — přepisovat do něj
   hotový a odladěný design systém by byla práce bez užitku. */
const CSS = [
  '/assets/css/fonts.css',
  '/assets/css/main.css',
  '/assets/css/site.css',
  '/assets/css/loader.css',
];

export const metadata: Metadata = {
  metadataBase: new URL('https://matlgroup.cz'),
  title: {
    default: 'Matl Automotive Group — vše pro vaše auto na jednom místě | Rajhradice u Brna',
    template: '%s | Matl Automotive Group',
  },
  description:
    'Antikoroze, nákup a prodej vozidel, čištění a detailing, fólie a polepy, přeprava vozidel i pneuservis. Rodinná dílna v Rajhradicích u Brna — jednáte přímo s majitelem.',
  openGraph: { type: 'website', locale: 'cs_CZ', siteName: 'Matl Automotive Group' },
  twitter: { card: 'summary_large_image' },
  icons: {
    icon: [
      { url: '/assets/media/favicon.ico', sizes: 'any' },
      { url: '/assets/media/favicon.svg', type: 'image/svg+xml' },
    ],
    apple: '/assets/media/favicon-512.png',
  },
};

export const viewport = { themeColor: '#101113' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    /* suppressHydrationWarning: skript níž dopisuje na <html> atribut
       data-mg-uvod ještě před hydratací. Je to jediné místo, kde se DOM mění
       dřív než React — a schválně na uzlu, který React jinak needituje. */
    <html lang="cs" suppressHydrationWarning>
      <head>
        {CSS.map((href) => (
          <link key={href} rel="stylesheet" href={href} />
        ))}
        {/* musí běžet před prvním vykreslením, jinak překryv na druhé
            stránce v pořadí probliknul */}
        <script dangerouslySetInnerHTML={{ __html: SKRIPT_HLAVICKA }} />
      </head>
      <body>
        <UvodniPrekryv />
        {children}
        {/* Chování (reveal animace, slideshow, FAQ, filtry galerie) obsluhuje
            původní main.js. Během migrace se mezi stránkami chodí obyčejnými
            <a>, ne přes next/link — každý přechod je tak plné načtení a skript
            se spolehlivě spustí znovu. Až se chování převede do komponent,
            půjde zapnout klientská navigace.

            MUSÍ běžet až po hydrataci (afterInteractive), ne jako <script defer>.
            main.js totiž sahá přímo do DOMu — nastavuje opacity:0 na [data-reveal],
            animace na [data-heroline] a --dur na slideshow. Když to stihne dřív,
            React při hydrataci najde atributy, které nevygeneroval, ohlásí
            neshodu a odmítne to spravit — reveal animace pak zůstanou viset. */}
        <Script src="/assets/js/main.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
