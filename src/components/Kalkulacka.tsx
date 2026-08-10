import Script from 'next/script';

/* Kalkulačka přepravy — přeneseno z web/Preprava.dc.html.

   Logiku i obsluhu dělají původní skripty (kalkulacka.js + kalkulacka-ui.js),
   které jsou pokryté testy v tools/test-kalkulacka.js. Nepřepisoval jsem je
   do Reactu schválně: fungují, jsou otestované a přepis by znamenal riziko
   bez užitku. Do Reactu se převedou, až bude potřeba měnit chování.

   Skripty musí běžet po hydrataci (afterInteractive) — sahají do DOMu
   a před hydratací by rozbily strom, stejně jako main.js.

   Blok je bez JS skrytý (hidden) — nemá smysl ukazovat formulář, který
   nespočítá. Odkryje ho kalkulacka-ui.js hned po načtení (CLAUDE.md §3). */

export default function Kalkulacka() {
  return (
    <>
      <div className="mg-kalk" data-kalk="" data-stav="klid" hidden>
        <div className="mg-kalk__accent" />
        <div className="mg-kalk__tex" />
        <div className="mg-kalk__in">
          <div>
            <h3 className="mg-kalk__h">Spočítat přepravu</h3>
            <p className="mg-kalk__t">
              <strong>Stačí zadat název města</strong> — přesnou ulici a číslo popisné vypisovat
              nemusíte. Když necháte pole „odkud" prázdné, počítáme výjezd z naší dílny
              v Rajhradicích.
            </p>

            <form className="mg-kalk__form" data-kalk-form="" noValidate>
              <div className="mg-field">
                <label htmlFor="kalk-odkud">Odkud</label>
                <input
                  id="kalk-odkud"
                  name="odkud"
                  type="text"
                  autoComplete="off"
                  placeholder="Rajhradice (dílna)"
                />
              </div>
              <div className="mg-field">
                <label htmlFor="kalk-kam">Kam</label>
                <input
                  id="kalk-kam"
                  name="kam"
                  type="text"
                  autoComplete="off"
                  placeholder="např. Praha"
                />
              </div>

              <p className="mg-form__note mg-kalk__full" style={{ margin: 0 }}>
                Do obou polí stačí <strong style={{ color: '#fff' }}>název města nebo obce</strong>{' '}
                — třeba „Praha" nebo „Olomouc". Přesnou adresu doladíme po telefonu.
              </p>

              <div className="mg-field mg-kalk__full">
                <label htmlFor="kalk-prepravnik">Typ přepravníku</label>
                <select id="kalk-prepravnik" name="prepravnik" defaultValue="otevreny">
                  <option value="otevreny">Otevřený — běžná přeprava</option>
                  <option value="kryty">Krytý — veteráni, sportovní a dražší vozy</option>
                </select>
              </div>

              <div className="mg-kalk__volby">
                <label className="mg-check">
                  <input type="checkbox" name="nepojizdne" /> <span>Vozidlo je nepojízdné</span>
                </label>
                <label className="mg-check">
                  <input type="checkbox" name="zpatecni" /> <span>Zpáteční přeprava</span>
                </label>
                <label className="mg-check">
                  <input type="checkbox" name="vikend" /> <span>Víkend nebo svátek</span>
                </label>
              </div>

              {/* Záložní pole. Je vidět jen tehdy, když se nepodaří spojit
                  s mapovou službou — jinak by uživatele zbytečně mátlo. */}
              <div className="mg-kalk__rucne mg-kalk__full" data-kalk-rucne="" hidden>
                <div className="mg-field">
                  <label htmlFor="kalk-km">Vzdálenost v kilometrech</label>
                  <input
                    id="kalk-km"
                    name="km"
                    type="number"
                    inputMode="numeric"
                    min="1"
                    max="3000"
                    step="1"
                    placeholder="např. 215"
                  />
                </div>
                <label className="mg-check" style={{ marginTop: 10 }}>
                  <input type="checkbox" name="zahranici" /> <span>Trasa vede do zahraničí</span>
                </label>
              </div>

              <p className="mg-kalk__stav" data-kalk-stav="" role="status" aria-live="polite" hidden />

              <div className="mg-kalk__full">
                <button className="mg-btn mg-btn--red mg-btn--md" type="submit" data-kalk-submit="">
                  <span>Spočítat cenu</span>
                </button>
              </div>
            </form>
          </div>

          <div>
            <div
              className="mg-kalk__vysledek"
              data-kalk-vysledek=""
              role="region"
              aria-label="Výsledek výpočtu"
              aria-live="polite"
              hidden
            />
            <p className="mg-kalk__prazdno">
              Až zadáte trasu, objeví se tu orientační cena i s rozpisem — uvidíte, z čeho se
              skládá, ne jen výsledné číslo.
            </p>
          </div>
        </div>
        <p className="mg-kalk__zdroj">
          Vzdálenost počítáme z dat{' '}
          <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">
            OpenStreetMap
          </a>{' '}
          přes službu OSRM.
        </p>
      </div>

      <Script src="/assets/js/kalkulacka.js" strategy="afterInteractive" />
      <Script src="/assets/js/kalkulacka-ui.js" strategy="afterInteractive" />
    </>
  );
}
