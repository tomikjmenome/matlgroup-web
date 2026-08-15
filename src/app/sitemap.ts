import type { MetadataRoute } from 'next';
import { SLUZBY, sluzbaUrl } from '@/lib/sluzby';
import { nactiRealizace } from '@/lib/galerie';

/* Sitemapa se generuje z registru služeb a z dat galerie, ne ručně.
   Statická verze měla sitemap.xml psanou rukou a už při čtyřech nových
   podstránkách se rozešla se skutečností — tohle se rozejít nemůže.

   TODO-NASAZENÍ: až bude známá doména, přepsat ZAKLAD. Dokud web běží na
   dočasné adrese, je v sitemapě jen orientační. */
const ZAKLAD = 'https://matlgroup.cz';

/* Sitemapa sahá do databáze kvůli galerii, takže se nesmí předgenerovat —
   build v Dockeru běží bez databáze a spadl by na ní. */
export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const dnes = new Date();

  const hlavni: MetadataRoute.Sitemap = [
    { url: `${ZAKLAD}/`, lastModified: dnes, changeFrequency: 'monthly', priority: 1 },
    { url: `${ZAKLAD}/poptavka`, lastModified: dnes, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${ZAKLAD}/kontakt`, lastModified: dnes, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${ZAKLAD}/o-nas`, lastModified: dnes, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${ZAKLAD}/galerie`, lastModified: dnes, changeFrequency: 'weekly', priority: 0.7 },
  ];

  const sluzby: MetadataRoute.Sitemap = SLUZBY.map((s) => ({
    url: `${ZAKLAD}${sluzbaUrl(s.slug)}`,
    lastModified: dnes,
    changeFrequency: 'monthly',
    priority: 0.8,
  }));

  const realizace: MetadataRoute.Sitemap = (await nactiRealizace()).map((r) => ({
    url: `${ZAKLAD}/galerie/${r.slug}`,
    lastModified: r.datum ? new Date(r.datum) : dnes,
    changeFrequency: 'yearly',
    priority: 0.5,
  }));

  /* Právní stránky do sitemapy nepatří — mají noindex a zatím jsou zástupné. */
  return [...hlavni, ...sluzby, ...realizace];
}
