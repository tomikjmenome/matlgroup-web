'use client';

import { useActionState, useRef, useState } from 'react';

import { zkontrolujVelikost } from '../limit-fotky';

import {
  odeberFotku,
  posunBlok,
  posunFotku,
  pridejBlok,
  pridejFotku,
  smazBlok,
  ulozBlok,
  type StavBloku,
} from '../bloky-akce';

const VYCHOZI: StavBloku = {};

export type FotkaVBloku = {
  mediaId: number;
  cesta: string;
  alt: string;
  role: 'before' | 'after' | null;
};

export type BlokProEditor = {
  id: number;
  typ: 'text' | 'foto' | 'fotky' | 'ba';
  h: string | null;
  t: string | null;
  popisek: string | null;
  fotky: FotkaVBloku[];
};

const NAZVY: Record<BlokProEditor['typ'], string> = {
  text: 'Text',
  foto: 'Jedna fotka',
  fotky: 'Mřížka fotek',
  ba: 'Před a po',
};

/* ---------- texty jednoho bloku ---------- */

function TextyBloku({ blok }: { blok: BlokProEditor }) {
  const [stav, akce, ceka] = useActionState(ulozBlok, VYCHOZI);

  /* Řízená pole, stejný důvod jako u formuláře realizace: React po doběhnutí
     akce formulář resetuje a neřízený text by po chybové hlášce zmizel. */
  const [h, setH] = useState(blok.h ?? '');
  const [t, setT] = useState(blok.t ?? '');
  const [popisek, setPopisek] = useState(blok.popisek ?? '');

  return (
    <form className="mga-blok__form" action={akce}>
      <input type="hidden" name="blokId" value={blok.id} />

      {stav.chyba && (
        <p className="mga-chyba" role="alert" aria-live="polite">
          {stav.chyba}
        </p>
      )}

      {blok.typ === 'text' ? (
        <>
          <div className="mg-field">
            <label htmlFor={`h-${blok.id}`}>Mezinadpis (nepovinný)</label>
            <input
              id={`h-${blok.id}`}
              name="h"
              type="text"
              value={h}
              onChange={(e) => setH(e.target.value)}
              maxLength={240}
            />
          </div>
          <div className="mg-field">
            <label htmlFor={`t-${blok.id}`}>Text *</label>
            <textarea
              id={`t-${blok.id}`}
              name="t"
              value={t}
              onChange={(e) => setT(e.target.value)}
              required
            />
            <span className="mga-napoveda">
              Prázdný řádek oddělí odstavce — delší vyprávění se dá napsat bez HTML.
            </span>
          </div>
        </>
      ) : (
        <div className="mg-field">
          <label htmlFor={`p-${blok.id}`}>Popisek pod fotkami (nepovinný)</label>
          <input
            id={`p-${blok.id}`}
            name="popisek"
            type="text"
            value={popisek}
            onChange={(e) => setPopisek(e.target.value)}
          />
        </div>
      )}

      <button className="mg-btn mg-btn--dark mg-btn--md" type="submit" disabled={ceka}>
        <span>{ceka ? 'Ukládám…' : 'Uložit blok'}</span>
      </button>
    </form>
  );
}

/* ---------- nahrání fotky do bloku ---------- */

function PridatFotku({ blok }: { blok: BlokProEditor }) {
  const [stav, akce, ceka] = useActionState(pridejFotku, VYCHOZI);
  const [nazevSouboru, setNazevSouboru] = useState('');
  const [chybaSouboru, setChybaSouboru] = useState<string | null>(null);
  const souborRef = useRef<HTMLInputElement>(null);

  /* Stejná kontrola jako u hlavní fotky — viz ../limit-fotky.ts. */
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

  const jeBa = blok.typ === 'ba';
  const jeJedna = blok.typ === 'foto';
  const uzMa = blok.fotky.length > 0;

  /* Formulář schválně nemá encType: u server akce ho React nastaví sám
     a ruční hodnotu jen přepíše s varováním v konzoli. */
  return (
    <form className="mga-blok__fotka" action={akce}>
      <input type="hidden" name="blokId" value={blok.id} />

      {(stav.chyba || chybaSouboru) && (
        <p className="mga-chyba" role="alert" aria-live="polite">
          {chybaSouboru ?? stav.chyba}
        </p>
      )}

      <div className="mg-field">
        <label htmlFor={`f-${blok.id}`}>
          {jeJedna && uzMa ? 'Nahradit fotku' : 'Přidat fotku'}
        </label>
        <input
          id={`f-${blok.id}`}
          name="fotka"
          type="file"
          ref={souborRef}
          accept="image/jpeg,image/png,image/webp"
          required
          onChange={(e) => vyberSouboru(e.target.files?.[0])}
        />
      </div>

      {jeBa && (
        <div className="mg-field">
          <label htmlFor={`r-${blok.id}`}>Která fotka to je *</label>
          <select id={`r-${blok.id}`} name="role" defaultValue="" required>
            <option value="">Vyberte</option>
            <option value="before">Před</option>
            <option value="after">Po</option>
          </select>
        </div>
      )}

      <div className="mg-field">
        <label htmlFor={`a-${blok.id}`}>Popis fotky pro čtečky obrazovky *</label>
        <input
          id={`a-${blok.id}`}
          name="alt"
          type="text"
          placeholder="např. Detail prahu po nástřiku"
          required
        />
      </div>

      <button className="mg-btn mg-btn--dark mg-btn--md" type="submit" disabled={ceka}>
        <span>{ceka ? 'Nahrávám…' : 'Nahrát'}</span>
      </button>
      {nazevSouboru && <span className="mga-napoveda">Vybráno: {nazevSouboru}</span>}
    </form>
  );
}

/* ---------- jeden blok ---------- */

function Blok({
  blok,
  prvni,
  posledni,
}: {
  blok: BlokProEditor;
  prvni: boolean;
  posledni: boolean;
}) {
  const [ptaSe, setPtaSe] = useState(false);
  const seradit = blok.typ === 'fotky' && blok.fotky.length > 1;

  return (
    <li className="mga-blok">
      <div className="mga-blok__hlava">
        <span className="mga-znak">{NAZVY[blok.typ]}</span>

        <div className="mga-blok__ovladani">
          <form action={posunBlok}>
            <input type="hidden" name="blokId" value={blok.id} />
            <input type="hidden" name="smer" value="nahoru" />
            <button className="mga-sipka" type="submit" disabled={prvni} aria-label="Posunout výš">
              ↑
            </button>
          </form>
          <form action={posunBlok}>
            <input type="hidden" name="blokId" value={blok.id} />
            <input type="hidden" name="smer" value="dolu" />
            <button
              className="mga-sipka"
              type="submit"
              disabled={posledni}
              aria-label="Posunout níž"
            >
              ↓
            </button>
          </form>
          <button className="mga-smazat" type="button" onClick={() => setPtaSe((p) => !p)}>
            Smazat blok
          </button>
        </div>
      </div>

      {ptaSe && (
        <div className="mga-smazat__potvrz">
          <p>Opravdu smazat tenhle blok i s fotkami, které jsou v něm?</p>
          <div className="mga-smazat__tlacitka">
            <form action={smazBlok}>
              <input type="hidden" name="blokId" value={blok.id} />
              <button className="mg-btn mg-btn--red mg-btn--md" type="submit">
                <span>Ano, smazat</span>
              </button>
            </form>
            <button
              className="mg-btn mg-btn--dark mg-btn--md"
              type="button"
              onClick={() => setPtaSe(false)}
            >
              <span>Nechat být</span>
            </button>
          </div>
        </div>
      )}

      <TextyBloku blok={blok} />

      {blok.typ !== 'text' && (
        <>
          {blok.fotky.length > 0 && (
            <ul className="mga-blok__fotky">
              {blok.fotky.map((f, i) => (
                <li key={f.mediaId}>
                  {/* eslint-disable-next-line @next/next/no-img-element --
                      soubor z /public, optimalizace by tu nic neušetřila */}
                  <img src={`/${f.cesta}`} alt={f.alt} />
                  <div className="mga-blok__fotka-info">
                    {f.role && (
                      <span className="mga-znak">{f.role === 'before' ? 'Před' : 'Po'}</span>
                    )}
                    <span className="mga-blok__alt">{f.alt}</span>
                    <div className="mga-blok__ovladani">
                      {seradit && (
                        <>
                          <form action={posunFotku}>
                            <input type="hidden" name="blokId" value={blok.id} />
                            <input type="hidden" name="mediaId" value={f.mediaId} />
                            <input type="hidden" name="smer" value="nahoru" />
                            <button
                              className="mga-sipka"
                              type="submit"
                              disabled={i === 0}
                              aria-label="Posunout fotku dopředu"
                            >
                              ←
                            </button>
                          </form>
                          <form action={posunFotku}>
                            <input type="hidden" name="blokId" value={blok.id} />
                            <input type="hidden" name="mediaId" value={f.mediaId} />
                            <input type="hidden" name="smer" value="dolu" />
                            <button
                              className="mga-sipka"
                              type="submit"
                              disabled={i === blok.fotky.length - 1}
                              aria-label="Posunout fotku dozadu"
                            >
                              →
                            </button>
                          </form>
                        </>
                      )}
                      <form action={odeberFotku}>
                        <input type="hidden" name="blokId" value={blok.id} />
                        <input type="hidden" name="mediaId" value={f.mediaId} />
                        <button className="mga-smazat" type="submit">
                          Odebrat
                        </button>
                      </form>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <PridatFotku blok={blok} />
        </>
      )}
    </li>
  );
}

/* ---------- celý editor ---------- */

export default function EditorBloku({
  realizaceId,
  bloky,
}: {
  realizaceId: number;
  bloky: BlokProEditor[];
}) {
  return (
    <section className="mga-obsah">
      <h2 className="mga__h2">Obsah realizace</h2>
      <p className="mga__lead">
        Bloky se na detailu realizace vykreslí v tomhle pořadí, takže text a fotky můžou
        být prostřídané.
      </p>

      {bloky.length === 0 ? (
        <p className="mga-obsah__prazdno">
          Zatím tu žádný blok není. Realizace se na webu zobrazí i bez nich — jen s
          popisem a hlavní fotkou.
        </p>
      ) : (
        <ul className="mga-obsah__seznam">
          {bloky.map((b, i) => (
            <Blok key={b.id} blok={b} prvni={i === 0} posledni={i === bloky.length - 1} />
          ))}
        </ul>
      )}

      <div className="mga-obsah__pridat">
        <span>Přidat blok:</span>
        {(Object.keys(NAZVY) as BlokProEditor['typ'][]).map((typ) => (
          <form key={typ} action={pridejBlok}>
            <input type="hidden" name="realizaceId" value={realizaceId} />
            <input type="hidden" name="typ" value={typ} />
            <button className="mg-btn mg-btn--dark mg-btn--md" type="submit">
              <span>{NAZVY[typ]}</span>
            </button>
          </form>
        ))}
      </div>
    </section>
  );
}
