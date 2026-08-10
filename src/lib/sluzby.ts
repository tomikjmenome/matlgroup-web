/* Registr služeb — přenesený z tools/sluzby.js.
   Zůstává JEDINÝM zdrojem pravdy o tom, které služby existují, v jakém jsou
   pořadí a jaká je jejich adresa. Navigace, blok „další služby", galerie
   i sitemapa z toho čerpají, takže nová služba se přidává na jednom místě.

   Adresy odpovídají mapě přesměrování z plánu §22.2 — /sluzby/<slug>. */

export type Sluzba = {
  /** pořadové číslo, zobrazuje se v dlaždicích */
  n: string;
  /** název, jak se píše na webu */
  h: string;
  /** slug — používá ho i galerie (data/galerie.json → sluzba) a poptávka */
  slug: string;
  /** krátký popis do dlaždice na homepage */
  popis: string;
};

export const SLUZBY: Sluzba[] = [
  {
    n: '01',
    h: 'Antikoroze',
    slug: 'antikoroze',
    popis: 'Nástřik dutin a podvozku, konzervace rámu.',
  },
  {
    n: '02',
    h: 'Nákup a prodej',
    slug: 'nakup-a-prodej',
    popis: 'Najdeme vám auto a prověříme ho. Zařídíme nejlepší pojištění včetně GAP. Prodáváme také čtyřkolky.',
  },
  {
    n: '03',
    h: 'Čištění a detailing',
    slug: 'cisteni-a-detailing',
    popis: 'Čištění interiéru i exteriéru, detailing a renovace laku — auto vrátíme jako nové.',
  },
  {
    n: '04',
    h: 'Fólie a polepy',
    slug: 'folie-a-polepy',
    popis: 'Reklamní polepy i ochrana laku na míru — od návrhu po aplikaci, celý proces zaštítíme od A do Z.',
  },
  {
    n: '05',
    h: 'Přeprava vozidel',
    slug: 'preprava-vozidel',
    popis: 'Krytým i otevřeným přepravníkem, pojištěno do 18 mil. Kč. Přepravu zajišťuje výhradně majitel firmy.',
  },
  {
    n: '06',
    h: 'Pneuservis',
    slug: 'pneuservis',
    popis: 'Přezutí, renovace kol a disků i uskladnění pneumatik přes sezónu.',
  },
];

/** Adresa podstránky služby. Jediné místo, kde se tvar URL skládá. */
export const sluzbaUrl = (slug: string) => `/sluzby/${slug}`;

/** Odkaz do poptávky předvyplněný službou. #formular je podstatný —
    bez něj návštěvník přistane na začátku stránky a formulář musí hledat
    (CLAUDE.md §1.4). */
export const poptavkaUrl = (slug?: string) =>
  slug ? `/poptavka?sluzba=${slug}#formular` : '/poptavka#formular';

export const najdiSluzbu = (slug: string) => SLUZBY.find((s) => s.slug === slug);

/* ---- firemní údaje, ať nejsou rozeseté po šablonách ---- */
export const FIRMA = {
  nazev: 'Matl Automotive Group',
  telHref: 'tel:+420732760085',
  telText: '732 760 085',
  email: 'info@matlgroup.cz',
  ulice: 'Opatovická 8',
  obec: 'Rajhradice',
  psc: '664 61',
} as const;
