'use client';

import { useEffect, useState } from 'react';
import type { RejstrikPolozka } from '@/lib/galerie';

/* Navigace „předchozí / další" na detailu realizace.

   Problém, který řeší: návštěvník si v galerii vyfiltruje třeba antikorozi,
   otevře jednu realizaci a klikne na „Další" — a přistane u pneuservisu,
   protože sousedé se počítali z celého seznamu. Filtr se tím tiše zahodil.

   Řešení: dlaždice v galerii nesou aktuální filtr v adrese (doplňuje main.js),
   tady se z něj sousedé přepočítají uvnitř výběru. Odkaz zpět do galerie si
   filtr taky nese, takže se návštěvník vrátí tam, odkud odešel.

   Server vyrenderuje sousedy z celého seznamu — tak to zůstává i bez JS
   a hydratace sedí. Přepočet proběhne až po ní. */

type Soused = { slug: string; titulek: string } | null;

const KLICE = ['sluzba', 'znacka', 'pridano'] as const;

function bezDiakritiky(s: string) {
  return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
}

export default function SousediRealizace({
  slug,
  rejstrik,
  vychoziPredchozi,
  vychoziDalsi,
}: {
  slug: string;
  rejstrik: RejstrikPolozka[];
  vychoziPredchozi: Soused;
  vychoziDalsi: Soused;
}) {
  const [predchozi, setPredchozi] = useState<Soused>(vychoziPredchozi);
  const [dalsi, setDalsi] = useState<Soused>(vychoziDalsi);
  const [dotaz, setDotaz] = useState('');

  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const filtr: Partial<Record<(typeof KLICE)[number], string>> = {};
    for (const k of KLICE) {
      const v = q.get(k);
      if (v) filtr[k] = v;
    }
    const hledani = q.get('q') ?? '';
    if (!Object.keys(filtr).length && !hledani) return; // bez filtru zůstává výchozí stav

    const vyber = rejstrik.filter((r) => {
      for (const [k, v] of Object.entries(filtr)) {
        if (r[k as (typeof KLICE)[number]] !== v) return false;
      }
      if (hledani && !bezDiakritiky(r.hledat).includes(bezDiakritiky(hledani))) return false;
      return true;
    });

    const i = vyber.findIndex((r) => r.slug === slug);
    if (i === -1) return; // otevřená realizace do filtru nespadá — nechat výchozí

    setDotaz(location.search);
    setPredchozi(vyber[i - 1] ?? null);
    setDalsi(vyber[i + 1] ?? null);
  }, [slug, rejstrik]);

  const odkaz = (s: NonNullable<Soused>) => `/galerie/${s.slug}${dotaz}`;

  return (
    <div className="g-detail__sousedi">
      {predchozi ? (
        <a className="g-detail__nav g-detail__nav--prev" href={odkaz(predchozi)}>
          <span>← Předchozí</span>
          <strong>{predchozi.titulek}</strong>
        </a>
      ) : (
        <span />
      )}
      {dalsi ? (
        <a className="g-detail__nav g-detail__nav--next" href={odkaz(dalsi)}>
          <span>Další →</span>
          <strong>{dalsi.titulek}</strong>
        </a>
      ) : (
        <span />
      )}
    </div>
  );
}
