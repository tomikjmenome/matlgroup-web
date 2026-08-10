import type { MetadataRoute } from 'next';

/* Nahrazuje původní public/robots.txt, který ukazoval na sitemapu na
   github.io. Generuje se z kódu, takže adresa sitemapy nemůže zůstat pozadu.

   TODO-NASAZENÍ: stejná doména jako v sitemap.ts — až bude jistá, změnit
   na jednom místě obojí. */
const ZAKLAD = 'https://matlgroup.cz';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
    },
    sitemap: `${ZAKLAD}/sitemap.xml`,
  };
}
