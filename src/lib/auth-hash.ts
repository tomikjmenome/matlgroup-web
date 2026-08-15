/* Parametry argon2id na jednom místě.

   Sdílí je seed (zakládá první účet) i přihlášení (ověřuje heslo). Kdyby
   se rozešly, hash ze seedu by se nedal ověřit a nikdo by se nepřihlásil.

   Tady schválně NENÍ `server-only`: seed běží přes tsx mimo Next, kde se
   ten alias nedá přeložit. Modul je čistá konfigurace, žádné tajemství
   neobsahuje.

   Hodnoty jsou doporučení OWASP pro argon2id (19 MiB, 2 iterace, 1 vlákno). */

/* `Algorithm.Argon2id` z @node-rs/argon2 je ambient const enum a projekt má
   `isolatedModules`, takže se na něj nedá odkázat — proto rovnou hodnota.
   Ověřeno za běhu: { Argon2d: 0, Argon2i: 1, Argon2id: 2 }. */
const ARGON2ID = 2;

export const ARGON_NASTAVENI = {
  algorithm: ARGON2ID,
  memoryCost: 19456,
  timeCost: 2,
  parallelism: 1,
} as const;
