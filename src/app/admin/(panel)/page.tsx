import { count, eq } from 'drizzle-orm';

import { db } from '@/db';
import { poptavky, realizace } from '@/db/schema';
import { vyzadujPrihlaseni } from '@/lib/dal';

export const metadata = { title: 'Přehled' };

export default async function Prehled() {
  /* Kontrola je i v layoutu, ale opakuje se tu schválně: `cache()` v DAL
     zajistí, že se do databáze sáhne jen jednou, a stránka tak nezávisí na
     tom, kdo ji do sebe zabalil. */
  const uzivatel = await vyzadujPrihlaseni();

  const [{ pocet: pocetRealizaci }] = await db.select({ pocet: count() }).from(realizace);
  const [{ pocet: pocetNovych }] = await db
    .select({ pocet: count() })
    .from(poptavky)
    .where(eq(poptavky.stav, 'nova'));

  return (
    <>
      <h1 className="mga__h1">Dobrý den, {uzivatel.jmeno}</h1>
      <p className="mga__lead">
        Odsud se bude spravovat obsah webu. Zatím je hotové přihlášení — správa
        galerie, poptávek a ceníků přibývají postupně.
      </p>

      <div className="mga__karty">
        <div className="mga__karta">
          <h2>Realizace v galerii</h2>
          <span className="mga__cislo">{pocetRealizaci}</span>
          <p>Zatím se plní ze souboru, editace přijde v dalším kroku.</p>
        </div>

        <div className="mga__karta">
          <h2>Nové poptávky</h2>
          <span className="mga__cislo">{pocetNovych}</span>
          <p>
            Formulář na webu zatím neodesílá — čeká se na e-mailovou adresu od
            majitele.
          </p>
        </div>
      </div>
    </>
  );
}
