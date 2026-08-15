/* Strop velikosti nahrávané fotky na jednom místě.

   Hlídá se dvakrát a obojí je potřeba:
   1. v prohlížeči (tenhle soubor), aby správce dostal českou hlášku hned
      a nečekal na odeslání deseti megabajtů,
   2. na serveru v src/lib/storage.ts, protože kontrola v prohlížeči se dá
      obejít a server akce jde zavolat i přímým POSTem.

   Musí zůstat NIŽŠÍ než `serverActions.bodySizeLimit` v next.config.ts —
   jinak by větší soubor shodil rámec dřív, než se k němu dostane naše
   hláška, a uživatel by viděl anglické „Body exceeded". */
export const MAX_MB_FOTKY = 12;

/** Vrátí českou hlášku, nebo null když je soubor v pořádku. */
export function zkontrolujVelikost(soubor: File | undefined | null): string | null {
  if (!soubor) return null;

  const mb = soubor.size / 1024 / 1024;
  if (mb <= MAX_MB_FOTKY) return null;

  return `Fotka má ${mb.toFixed(1)} MB, což je nad limit ${MAX_MB_FOTKY} MB. Zmenšete ji prosím a zkuste to znovu.`;
}
