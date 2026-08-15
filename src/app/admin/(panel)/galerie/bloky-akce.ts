'use server';

import { and, asc, desc, eq, gt, lt, sql as raw } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

import { db } from '@/db';
import { blokMedia, bloky, realizace } from '@/db/schema';
import { vyzadujPrihlaseni } from '@/lib/dal';
import { nahrajFotku } from '@/lib/storage';

export type StavBloku = { chyba?: string };

/* ============================================================
   Bloky obsahu realizace.

   Každá operace je samostatná server akce nad jedním blokem, ne jeden velký
   formulář posílající celý obsah. Důvod je praktický: obsah může mít deset
   bloků a dvacet fotek a jedno neopatrné uložení by přepsalo všechno.
   Takhle se vždycky mění jen to, na co správce klikl.
   ============================================================ */

/** Po zásahu do obsahu se musí obnovit admin i veřejný detail realizace. */
async function obnovStranky(blokIdNeboRealizaceId: { blokId?: number; realizaceId?: number }) {
  let realizaceId = blokIdNeboRealizaceId.realizaceId;

  if (!realizaceId && blokIdNeboRealizaceId.blokId) {
    const [b] = await db
      .select({ realizaceId: bloky.realizaceId })
      .from(bloky)
      .where(eq(bloky.id, blokIdNeboRealizaceId.blokId))
      .limit(1);
    realizaceId = b?.realizaceId;
  }

  if (!realizaceId) return;

  const [r] = await db
    .select({ slug: realizace.slug })
    .from(realizace)
    .where(eq(realizace.id, realizaceId))
    .limit(1);

  revalidatePath(`/admin/galerie/${realizaceId}`);
  if (r) revalidatePath(`/galerie/${r.slug}`);
}

/* ---------- přidání a mazání bloku ---------- */

const POVOLENE_TYPY = ['text', 'foto', 'fotky', 'ba'] as const;
type TypBloku = (typeof POVOLENE_TYPY)[number];

export async function pridejBlok(formData: FormData) {
  await vyzadujPrihlaseni();

  const realizaceId = Number(formData.get('realizaceId'));
  const typ = String(formData.get('typ')) as TypBloku;

  if (!Number.isInteger(realizaceId) || !POVOLENE_TYPY.includes(typ)) return;

  /* Nový blok jde na konec — `poradi` se odvozuje z největšího čísla, ne
     z počtu bloků. Po smazání prostředního bloku by počet dal číslo, které
     už existuje, a pořadí by se rozhodovalo náhodně. */
  const [posledni] = await db
    .select({ poradi: bloky.poradi })
    .from(bloky)
    .where(eq(bloky.realizaceId, realizaceId))
    .orderBy(desc(bloky.poradi))
    .limit(1);

  await db.insert(bloky).values({
    realizaceId,
    typ,
    poradi: (posledni?.poradi ?? -1) + 1,
  });

  await obnovStranky({ realizaceId });
}

export async function smazBlok(formData: FormData) {
  await vyzadujPrihlaseni();

  const blokId = Number(formData.get('blokId'));
  if (!Number.isInteger(blokId)) return;

  /* Pořadí se řeší před smazáním — potom už se realizace k bloku nedohledá. */
  await obnovStranky({ blokId });
  await db.delete(bloky).where(eq(bloky.id, blokId));
}

/* ---------- texty bloku ---------- */

export async function ulozBlok(_stav: StavBloku, formData: FormData): Promise<StavBloku> {
  await vyzadujPrihlaseni();

  const blokId = Number(formData.get('blokId'));
  if (!Number.isInteger(blokId)) return { chyba: 'Blok se nenašel.' };

  const text = String(formData.get('t') ?? '').trim();
  const nadpis = String(formData.get('h') ?? '').trim();
  const popisek = String(formData.get('popisek') ?? '').trim();

  const [b] = await db.select({ typ: bloky.typ }).from(bloky).where(eq(bloky.id, blokId)).limit(1);
  if (!b) return { chyba: 'Blok se nenašel.' };

  if (b.typ === 'text' && !text) {
    return { chyba: 'Textový blok bez textu by na webu zůstal prázdný. Doplňte prosím text.' };
  }

  await db
    .update(bloky)
    .set(
      b.typ === 'text'
        ? { h: nadpis || null, t: text }
        : { popisek: popisek || null }
    )
    .where(eq(bloky.id, blokId));

  await obnovStranky({ blokId });
  return {};
}

/* ---------- pořadí ---------- */

/** Prohodí blok se sousedem. Mění se `poradi`, ne pořadí řádků v tabulce. */
export async function posunBlok(formData: FormData) {
  await vyzadujPrihlaseni();

  const blokId = Number(formData.get('blokId'));
  const nahoru = formData.get('smer') === 'nahoru';
  if (!Number.isInteger(blokId)) return;

  const [tento] = await db
    .select({ id: bloky.id, poradi: bloky.poradi, realizaceId: bloky.realizaceId })
    .from(bloky)
    .where(eq(bloky.id, blokId))
    .limit(1);
  if (!tento) return;

  const [soused] = await db
    .select({ id: bloky.id, poradi: bloky.poradi })
    .from(bloky)
    .where(
      and(
        eq(bloky.realizaceId, tento.realizaceId),
        nahoru ? lt(bloky.poradi, tento.poradi) : gt(bloky.poradi, tento.poradi)
      )
    )
    .orderBy(nahoru ? desc(bloky.poradi) : asc(bloky.poradi))
    .limit(1);

  /* Na kraji seznamu není s kým prohazovat — tlačítko je v takovém případě
     stejně vypnuté, tohle je jen pojistka proti přímému POSTu. */
  if (!soused) return;

  await db.transaction(async (tx) => {
    await tx.update(bloky).set({ poradi: soused.poradi }).where(eq(bloky.id, tento.id));
    await tx.update(bloky).set({ poradi: tento.poradi }).where(eq(bloky.id, soused.id));
  });

  await obnovStranky({ realizaceId: tento.realizaceId });
}

/** Totéž pro fotky uvnitř bloku typu `fotky`. */
export async function posunFotku(formData: FormData) {
  await vyzadujPrihlaseni();

  const blokId = Number(formData.get('blokId'));
  const mediaId = Number(formData.get('mediaId'));
  const nahoru = formData.get('smer') === 'nahoru';
  if (!Number.isInteger(blokId) || !Number.isInteger(mediaId)) return;

  const [tato] = await db
    .select({ poradi: blokMedia.poradi })
    .from(blokMedia)
    .where(and(eq(blokMedia.blokId, blokId), eq(blokMedia.mediaId, mediaId)))
    .limit(1);
  if (!tato) return;

  const [soused] = await db
    .select({ mediaId: blokMedia.mediaId, poradi: blokMedia.poradi })
    .from(blokMedia)
    .where(
      and(
        eq(blokMedia.blokId, blokId),
        nahoru ? lt(blokMedia.poradi, tato.poradi) : gt(blokMedia.poradi, tato.poradi)
      )
    )
    .orderBy(nahoru ? desc(blokMedia.poradi) : asc(blokMedia.poradi))
    .limit(1);
  if (!soused) return;

  await db.transaction(async (tx) => {
    await tx
      .update(blokMedia)
      .set({ poradi: soused.poradi })
      .where(and(eq(blokMedia.blokId, blokId), eq(blokMedia.mediaId, mediaId)));
    await tx
      .update(blokMedia)
      .set({ poradi: tato.poradi })
      .where(and(eq(blokMedia.blokId, blokId), eq(blokMedia.mediaId, soused.mediaId)));
  });

  await obnovStranky({ blokId });
}

/* ---------- fotky v bloku ---------- */

export async function pridejFotku(_stav: StavBloku, formData: FormData): Promise<StavBloku> {
  await vyzadujPrihlaseni();

  const blokId = Number(formData.get('blokId'));
  if (!Number.isInteger(blokId)) return { chyba: 'Blok se nenašel.' };

  const [b] = await db.select({ typ: bloky.typ }).from(bloky).where(eq(bloky.id, blokId)).limit(1);
  if (!b) return { chyba: 'Blok se nenašel.' };

  const soubor = formData.get('fotka');
  if (!(soubor instanceof File) || soubor.size === 0) {
    return { chyba: 'Vyberte prosím fotku.' };
  }

  const role = formData.get('role');
  const jeBa = b.typ === 'ba';
  if (jeBa && role !== 'before' && role !== 'after') {
    return { chyba: 'Vyberte, jestli je to fotka před, nebo po.' };
  }

  const vysledek = await nahrajFotku(soubor, String(formData.get('alt') ?? ''));
  if (!vysledek.ok) return { chyba: vysledek.chyba };

  await db.transaction(async (tx) => {
    /* Typ `foto` má jedinou fotku a typ `ba` jednu v každé roli — nová
       tu starou nahrazuje, jinak by se v bloku hromadily neviditelné vazby. */
    if (b.typ === 'foto') {
      await tx.delete(blokMedia).where(eq(blokMedia.blokId, blokId));
    } else if (jeBa) {
      await tx
        .delete(blokMedia)
        .where(and(eq(blokMedia.blokId, blokId), eq(blokMedia.role, role as 'before' | 'after')));
    }

    const [posledni] = await tx
      .select({ poradi: raw<number>`coalesce(max(${blokMedia.poradi}), -1)` })
      .from(blokMedia)
      .where(eq(blokMedia.blokId, blokId));

    await tx.insert(blokMedia).values({
      blokId,
      mediaId: vysledek.mediaId,
      role: jeBa ? (role as 'before' | 'after') : null,
      poradi: jeBa ? (role === 'before' ? 0 : 1) : (posledni?.poradi ?? -1) + 1,
    });
  });

  await obnovStranky({ blokId });
  return {};
}

export async function odeberFotku(formData: FormData) {
  await vyzadujPrihlaseni();

  const blokId = Number(formData.get('blokId'));
  const mediaId = Number(formData.get('mediaId'));
  if (!Number.isInteger(blokId) || !Number.isInteger(mediaId)) return;

  /* Ruší se jen vazba. Záznam v `media` a soubor zůstávají — stejná fotka
     může být použitá i jinde a mazat ji naslepo by ji odstranilo odjinud. */
  await db
    .delete(blokMedia)
    .where(and(eq(blokMedia.blokId, blokId), eq(blokMedia.mediaId, mediaId)));

  await obnovStranky({ blokId });
}
