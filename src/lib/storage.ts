import 'server-only';

import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

import sharp, { type Metadata, type Sharp } from 'sharp';

import { db } from '@/db';
import { media } from '@/db/schema';

/* ============================================================
   Nahrávání fotek.

   Soubory jdou do public/uploads/<rok>/, do databáze se ukládá cesta bez
   úvodního lomítka — stejně jako u médií ze seedu, takže `cestaFotky()`
   v galerii funguje na obojí beze změny.

   EXIF se NEPŘENÁŠÍ. sharp metadata zahazuje, dokud se nezavolá
   `withMetadata()` — a to se tu volat nesmí. Fotky z telefonu totiž běžně
   nesou GPS souřadnice dílny i zákazníkovy adresy a ty na veřejném webu
   nemají co dělat.
   ============================================================ */

/* 12 MB — fotka z mobilu se vejde, ale někdo omylem nenahraje video.
   Hodnota se sdílí s kontrolou v prohlížeči; strop `serverActions.bodySizeLimit`
   v next.config.ts musí být VYŠŠÍ, jinak by velký soubor shodil rámec dřív,
   než se sem dostane a vrátí českou hlášku. */
const MAX_BAJTU = 12 * 1024 * 1024;

/** Nad tuhle šířku se fotka zmenší. Na web se víc stejně nikdy nevykreslí. */
const MAX_SIRKA = 2000;

export type VysledekUploadu = { ok: true; mediaId: number } | { ok: false; chyba: string };

/** Adresář pro nahrané soubory. V Dockeru je to volume, ať přežije rebuild. */
const korenUploadu = () => path.join(process.cwd(), 'public', 'uploads');

export async function nahrajFotku(soubor: File, altText: string): Promise<VysledekUploadu> {
  if (soubor.size === 0) return { ok: false, chyba: 'Soubor je prázdný.' };

  if (soubor.size > MAX_BAJTU) {
    return {
      ok: false,
      chyba: `Fotka je moc velká (${(soubor.size / 1024 / 1024).toFixed(1)} MB). Nahrajte prosím soubor do 12 MB.`,
    };
  }

  const alt = altText.trim();
  if (!alt) {
    /* alt_text je v databázi NOT NULL schválně — popisek pro odečítač obrazovky
       se nemá dodělávat „někdy potom". */
    return { ok: false, chyba: 'Doplňte prosím popis fotky pro čtečky obrazovky.' };
  }

  const vstup = Buffer.from(await soubor.arrayBuffer());

  /* Typ se nebere z `soubor.type` — ten posílá prohlížeč a dá se podvrhnout.
     Rozhoduje to, co v datech opravdu najde sharp. */
  let obraz: Sharp;
  let popis: Metadata;
  try {
    obraz = sharp(vstup, { failOn: 'error' });
    popis = await obraz.metadata();
  } catch {
    return { ok: false, chyba: 'Tenhle soubor nevypadá jako obrázek. Nahrajte JPEG, PNG nebo WebP.' };
  }

  if (!popis.format || !['jpeg', 'png', 'webp', 'avif', 'tiff'].includes(popis.format)) {
    return { ok: false, chyba: 'Nepodporovaný formát obrázku. Použijte JPEG, PNG nebo WebP.' };
  }

  const zmensit = (popis.width ?? 0) > MAX_SIRKA;

  /* rotate() bez argumentu srovná fotku podle EXIF orientace DŘÍV, než se
     metadata zahodí — jinak by fotky z mobilu ležely na boku. */
  const hotovy = await obraz
    .rotate()
    .resize(zmensit ? { width: MAX_SIRKA, withoutEnlargement: true } : undefined)
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer({ resolveWithObject: true });

  const rok = String(new Date().getFullYear());
  const nazev = `${randomUUID()}.jpg`;
  const relativni = `uploads/${rok}/${nazev}`;

  await mkdir(path.join(korenUploadu(), rok), { recursive: true });
  await writeFile(path.join(korenUploadu(), rok, nazev), hotovy.data);

  const [radek] = await db
    .insert(media)
    .values({
      cesta: relativni,
      altText: alt,
      sirka: hotovy.info.width,
      vyska: hotovy.info.height,
      /* `varianty` (srcset ze sharpu) zůstávají prázdné schválně: web zatím
         nikde srcset nevykresluje, takže by se generovaly soubory, které nikdo
         nenačte. Až se do galerie srcset doplní, dogeneruje se to tady. */
    })
    .returning({ id: media.id });

  return { ok: true, mediaId: radek.id };
}
