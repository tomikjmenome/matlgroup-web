'use client';

import { useActionState, useEffect, useRef, useState } from 'react';

import { ulozRealizaci, type StavFormulare } from '../akce';
import { MAX_MB_FOTKY, zkontrolujVelikost } from '../limit-fotky';

const VYCHOZI: StavFormulare = {};

export type HodnotyRealizace = {
  id: number | null;
  slug: string;
  titulek: string;
  sluzba: string;
  znacka: string;
  model: string;
  rok: string;
  datum: string;
  popis: string;
  featured: boolean;
  publikovano: boolean;
  demo: boolean;
};

type Props = {
  hodnoty: HodnotyRealizace;
  sluzby: { slug: string; nazev: string }[];
  znacky: string[];
};

export default function FormularRealizace({ hodnoty, sluzby, znacky }: Props) {
  const [stav, akce, ceka] = useActionState(ulozRealizaci, VYCHOZI);

  /* VŠECHNA pole jsou řízená schválně. React po doběhnutí server akce
     formulář vyresetuje, takže neřízené inputy se při chybové hlášce
     vyprázdní — na tomhle formuláři by správce přišel o všechno, co napsal.
     (Na přihlášení je to jen e-mail, tady je to celá realizace.) */
  const [pole, setPole] = useState(hodnoty);
  const uprav = <K extends keyof HodnotyRealizace>(klic: K, hodnota: HodnotyRealizace[K]) =>
    setPole((p) => ({ ...p, [klic]: hodnota }));

  /* Soubor řízený být nemůže — hodnotu <input type="file"> nastavit nejde.
     Reset ho tedy vyhodí a jediné, co se dá udělat, je říct to nahlas. */
  const souborRef = useRef<HTMLInputElement>(null);
  const [nazevSouboru, setNazevSouboru] = useState('');
  const [fotkaZmizela, setFotkaZmizela] = useState(false);
  const [chybaSouboru, setChybaSouboru] = useState<string | null>(null);

  /* Velikost se hlídá už při výběru. Bez toho by se deset megabajtů poslalo
     na server jen proto, aby je odmítl — a nad stropem server akce by se
     místo české hlášky ukázala anglická hláška rámce. */
  function vyberSouboru(soubor: File | undefined) {
    const chyba = zkontrolujVelikost(soubor);
    setChybaSouboru(chyba);

    if (chyba) {
      if (souborRef.current) souborRef.current.value = '';
      setNazevSouboru('');
      return;
    }
    setNazevSouboru(soubor?.name ?? '');
  }

  useEffect(() => {
    if (!stav.chyba) return;
    setFotkaZmizela((driv) => driv || nazevSouboru !== '');
    setNazevSouboru('');
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reagujeme na novou chybu, ne na jméno souboru
  }, [stav]);

  /* Formulář schválně nemá encType: u server akce ho React nastaví sám
     a ruční hodnotu jen přepíše s varováním v konzoli. */
  return (
    <form className="mg-form mga-form" action={akce}>
      {stav.chyba && (
        <p className="mga-chyba mg-form__row--full" role="alert" aria-live="polite">
          {stav.chyba}
          {fotkaZmizela && ' Vyberte prosím znovu i fotku — prohlížeč ji z formuláře odstranil.'}
        </p>
      )}

      {pole.id !== null && <input type="hidden" name="id" value={pole.id} />}

      <div className="mg-field mg-form__row--full">
        <label htmlFor="r-titulek">Název realizace *</label>
        <input
          id="r-titulek"
          name="titulek"
          type="text"
          value={pole.titulek}
          onChange={(e) => uprav('titulek', e.target.value)}
          placeholder="např. Škoda Octavia — antikoroze podvozku"
          required
          maxLength={240}
        />
      </div>

      <div className="mg-field">
        <label htmlFor="r-sluzba">Služba *</label>
        <select
          id="r-sluzba"
          name="sluzba"
          value={pole.sluzba}
          onChange={(e) => uprav('sluzba', e.target.value)}
          required
        >
          <option value="">Vyberte službu</option>
          {sluzby.map((s) => (
            <option key={s.slug} value={s.slug}>
              {s.nazev}
            </option>
          ))}
        </select>
      </div>

      <div className="mg-field">
        <label htmlFor="r-slug">Adresa na webu</label>
        <input
          id="r-slug"
          name="slug"
          type="text"
          value={pole.slug}
          onChange={(e) => uprav('slug', e.target.value)}
          placeholder="doplní se z názvu"
          maxLength={160}
        />
        <span className="mga-napoveda">
          Nechte prázdné a složí se z názvu. Změnou u zveřejněné realizace se rozbijí
          odkazy, které už někdo sdílel.
        </span>
      </div>

      <div className="mg-field">
        <label htmlFor="r-znacka">Značka</label>
        {/* volný text s našeptáváním — nová značka se založí sama */}
        <input
          id="r-znacka"
          name="znacka"
          type="text"
          value={pole.znacka}
          onChange={(e) => uprav('znacka', e.target.value)}
          list="znacky-seznam"
          maxLength={80}
        />
        <datalist id="znacky-seznam">
          {znacky.map((z) => (
            <option key={z} value={z} />
          ))}
        </datalist>
      </div>

      <div className="mg-field">
        <label htmlFor="r-model">Model</label>
        <input
          id="r-model"
          name="model"
          type="text"
          value={pole.model}
          onChange={(e) => uprav('model', e.target.value)}
          maxLength={120}
        />
      </div>

      <div className="mg-field">
        <label htmlFor="r-rok">Rok výroby vozu</label>
        <input
          id="r-rok"
          name="rok"
          type="number"
          inputMode="numeric"
          min={1900}
          max={2100}
          value={pole.rok}
          onChange={(e) => uprav('rok', e.target.value)}
        />
      </div>

      <div className="mg-field">
        <label htmlFor="r-datum">Datum realizace</label>
        <input
          id="r-datum"
          name="datum"
          type="date"
          value={pole.datum}
          onChange={(e) => uprav('datum', e.target.value)}
        />
        <span className="mga-napoveda">Řadí galerii. Bez data jde realizace na konec.</span>
      </div>

      <div className="mg-field mg-form__row--full">
        <label htmlFor="r-popis">Popis</label>
        <textarea
          id="r-popis"
          name="popis"
          value={pole.popis}
          onChange={(e) => uprav('popis', e.target.value)}
          placeholder="Co se na voze dělalo. Zobrazí se na detailu realizace."
        />
      </div>

      <div className="mg-field mg-form__row--full">
        <label htmlFor="r-fotka">
          {pole.id === null ? 'Hlavní fotka' : 'Nahradit hlavní fotku'}
        </label>
        <input
          id="r-fotka"
          name="fotka"
          type="file"
          ref={souborRef}
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => vyberSouboru(e.target.files?.[0])}
        />
        {chybaSouboru && (
          <span className="mga-chyba" role="alert" aria-live="polite">
            {chybaSouboru}
          </span>
        )}
        <span className="mga-napoveda">
          JPEG, PNG nebo WebP do {MAX_MB_FOTKY} MB. Fotka se automaticky zmenší a
          odstraní se z ní údaje o místě pořízení.
          {nazevSouboru && <strong> Vybráno: {nazevSouboru}</strong>}
        </span>
      </div>

      <div className="mg-field mg-form__row--full">
        <label htmlFor="r-fotka-alt">
          Popis fotky pro čtečky obrazovky{nazevSouboru && ' *'}
        </label>
        <input
          id="r-fotka-alt"
          name="fotkaAlt"
          type="text"
          placeholder="např. Podvozek Octavie po nástřiku voskem"
          /* Povinný jen když se fotka opravdu nahrává. Prohlížeč to zastaví
             dřív, než se formulář odešle — a správce tak nepřijde o vybraný
             soubor kvůli chybě, kterou jde poznat na místě. */
          required={nazevSouboru !== ''}
        />
        <span className="mga-napoveda">Povinný, pokud nahráváte fotku.</span>
      </div>

      <label className="mg-check mg-form__row--full">
        <input
          type="checkbox"
          name="publikovano"
          checked={pole.publikovano}
          onChange={(e) => uprav('publikovano', e.target.checked)}
        />
        <span>Zveřejnit na webu</span>
      </label>
      <label className="mg-check mg-form__row--full">
        <input
          type="checkbox"
          name="featured"
          checked={pole.featured}
          onChange={(e) => uprav('featured', e.target.checked)}
        />
        <span>Vypíchnout (přednostní pořadí v galerii)</span>
      </label>
      <label className="mg-check mg-form__row--full">
        <input
          type="checkbox"
          name="demo"
          checked={pole.demo}
          onChange={(e) => uprav('demo', e.target.checked)}
        />
        <span>Ukázkový záznam — na webu dostane štítek UKÁZKA</span>
      </label>

      <div className="mga-form__akce mg-form__row--full">
        <button className="mg-btn mg-btn--red mg-btn--md" type="submit" disabled={ceka}>
          <span>{ceka ? 'Ukládám…' : 'Uložit'}</span>
        </button>
        <a className="mg-btn mg-btn--dark mg-btn--md" href="/admin/galerie">
          <span>Zpět na seznam</span>
        </a>
      </div>
    </form>
  );
}
