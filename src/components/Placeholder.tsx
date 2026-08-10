/* Zástupné fotky — brandovaná komponenta z loader.css.
   Drží rozvržení, dokud klient nedodá fotodokumentaci, a vypadá jako
   součást webu, ne jako díra. Štítek říká, jaká fotka sem přijde.

   TODO-FOTO: celý .mg-loader nahradit
   <img class="img-load" data-src="…" alt="…"> — nic dalšího se nemění. */

const LOGO = '/assets/media/e50ef4c6-83f6-4ae4-a96a-efd81e74224e.png';

function Ramecek({ popisek }: { popisek: string }) {
  return (
    <div className="img-slot">
      <div className="mg-loader">
        <div className="mg-loader__grid" />
        <div className="mg-loader__scan" />
        <div className="mg-loader__tag">{popisek}</div>
        <div className="mg-logo" style={{ ['--logo' as string]: `url('${LOGO}')` }}>
          <img src={LOGO} alt="Matl Automotive Group" />
          <div className="mg-logo__shine" />
        </div>
      </div>
    </div>
  );
}

/** Dvojice zástupných fotek vedle sebe (.mg-fotky--2). */
export default function ZastupneFotky({ popisky }: { popisky: [string, string] }) {
  return (
    <div className="mg-fotky mg-fotky--2" data-reveal-po="">
      <Ramecek popisek={popisky[0]} />
      <Ramecek popisek={popisky[1]} />
    </div>
  );
}
