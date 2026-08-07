/* ============================================================
   Šablony sdílených bloků. Tohle je JEDINÉ místo, kde existuje
   markup navigace a patičky — do stránek se jen vygeneruje.
   ============================================================ */

const LOGO_DARK  = 'assets/media/748b7f3b-4647-4deb-a417-37d1e6d5c639.png';
const LOGO_WHITE = 'assets/media/e50ef4c6-83f6-4ae4-a96a-efd81e74224e.png';
const TEL_HREF   = 'tel:+420732760085';
const TEL_TEXT   = '732 760 085';

const SVG = {
  phone: '<svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor"><path d="M6.6 10.8a15.5 15.5 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.58 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1 11.4 11.4 0 0 0 .58 3.6 1 1 0 0 1-.25 1z"></path></svg>',
  ig: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"></rect><circle cx="12" cy="12" r="4.2"></circle><circle cx="17.4" cy="6.6" r="1.2" fill="currentColor" stroke="none"></circle></svg>',
  fb: '<svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor"><path d="M13.5 21v-7.2h2.4l.36-2.8H13.5V9.2c0-.81.23-1.36 1.39-1.36h1.48V5.35c-.26-.03-1.14-.11-2.16-.11-2.14 0-3.61 1.31-3.61 3.71v2.05H8.2v2.8h2.4V21h2.9z"></path></svg>',
  wa: '<svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a9.9 9.9 0 0 0-8.55 14.9L2 22l5.25-1.38A9.9 9.9 0 1 0 12 2zm0 18.1a8.1 8.1 0 0 1-4.13-1.13l-.3-.18-3.06.8.82-2.99-.2-.31A8.14 8.14 0 1 1 12 20.1zm4.46-6.07c-.24-.12-1.44-.71-1.66-.79s-.39-.12-.55.12-.63.79-.77.95-.28.18-.53.06a6.65 6.65 0 0 1-1.96-1.21 7.35 7.35 0 0 1-1.35-1.68c-.14-.24 0-.37.11-.5s.24-.28.37-.42a1.68 1.68 0 0 0 .24-.41.45.45 0 0 0 0-.43c-.06-.12-.55-1.32-.75-1.81s-.4-.42-.55-.42h-.47a.9.9 0 0 0-.65.3 2.72 2.72 0 0 0-.85 2 4.72 4.72 0 0 0 1 2.52 10.85 10.85 0 0 0 4.15 3.67 14 14 0 0 0 1.39.51 3.35 3.35 0 0 0 1.53.1 2.5 2.5 0 0 0 1.64-1.16 2 2 0 0 0 .14-1.16c-.06-.1-.22-.16-.46-.28z"></path></svg>',
};


/* Stránky v podadresáři (např. galerie/<slug>/) potřebují u relativních
   odkazů prefix ../../ — jinak by mířily do svého adresáře. Absolutní
   odkazy, kotvy, tel: a mailto: se nechávají být. */
const abs = h => /^(https?:|tel:|mailto:|#|\/|data:)/.test(h || '');
const U = (p, h) => (p && p.base && h && !abs(h)) ? p.base + h : h;

const social = (extra = '') => `<div class="mg-soc${extra}">
      <a href="https://www.instagram.com/matl.group/" target="_blank" rel="noopener" aria-label="Instagram">${SVG.ig}</a>
      <a href="https://www.facebook.com/sezenkarucz/?locale=cs_CZ" target="_blank" rel="noopener" aria-label="Facebook">${SVG.fb}</a>
      <a href="https://wa.me/420732760085" target="_blank" rel="noopener" aria-label="WhatsApp">${SVG.wa}</a>
    </div>`;

/* ---------- nav desktop ---------- */
function nav(p) {
  const links = p.nav.map(([text, href, mod]) =>
    `    <a class="mg-nav__link${mod === 'up' ? ' mg-nav__link--up' : ''}" href="${U(p, href)}">${text}</a>`
  ).join('\n');

  // Prázdný <span> pod logem drží logo ve stejné výšce na všech stránkách.
  // Bez něj se logo ve flex-column vycentruje a sedí o pár px níž.
  return `<nav class="mg-nav${p.navClass}"${p.shrinkNav ? ' data-shrinknav=""' : ''}>
  <a class="mg-nav__brand" href="${U(p, p.home || 'index.html')}" aria-label="Matl Automotive Group — úvodní stránka">
    <img class="mg-nav__logo" src="${U(p, LOGO_DARK)}" alt="Matl Automotive Group">
    <span class="mg-nav__sub"><br></span>
  </a>
  <div class="mg-nav__links">
${links}
    <a class="mg-btn mg-btn--dark" href="${TEL_HREF}"><span>${TEL_TEXT}</span></a>
  </div>
</nav>`;
}

/* ---------- nav mobil ---------- */
function navm(p) {
  const links = p.navm.map(([text, href, mod]) =>
    `        <a class="mg-navm__link${mod === 'up' ? ' mg-navm__link--up' : ''}" href="${U(p, href)}">${text}</a>`
  ).join('\n');

  return `<nav class="mg-navm${p.navmClass}">
  <a class="mg-navm__brand" href="${U(p, p.home || 'index.html')}" aria-label="Matl Automotive Group — úvodní stránka">
    <img class="mg-navm__logo" src="${U(p, LOGO_DARK)}" alt="Matl Automotive Group">
  </a>
  <div class="mg-navm__actions">
    <a class="mg-navm__call" href="${TEL_HREF}" aria-label="Zavolat">${SVG.phone}</a>
    <details data-mmenu="" style="position:static;">
      <summary class="mg-navm__burger" aria-label="Menu"><span></span><span></span><span></span></summary>
      <div class="mg-navm__panel" data-mpanel="">
${links}
        <div class="mg-navm__cta">
          <a class="mg-btn mg-btn--dark mg-btn--block" href="${TEL_HREF}"><span>Zavolat ${TEL_TEXT}</span></a>
        </div>
      </div>
    </details>
  </div>
</nav>`;
}

/* ---------- patička desktop ---------- */
function footer(p) {
  const h = p.home;   // '' na homepage, 'index.html' na podstránkách
  return `<footer class="mg-footer${p.footerClass}">
  <div class="mg-footer__grid">
    <div class="mg-footer__col" style="gap:10px;">
      <img class="mg-footer__logo" src="${U(p, LOGO_WHITE)}" alt="Matl Automotive Group">
      <span class="mg-footer__tag">Jedna skupina, tři firmy pod jednou střechou:<br>Sežeňkáru.cz · Ochranné vosky · Matl Group</span>
    </div>
    <div class="mg-footer__col">
      <strong class="mg-footer__h">Služby</strong>
      <a class="mg-footer__link" href="${U(p, 'Antikoroze.dc.html')}">Antikorozní ochrana</a>
      <a class="mg-footer__link" href="${U(p, 'Preprava.dc.html')}">Přeprava vozidel</a>
      <a class="mg-footer__link" href="${U(p, h + '#sluzby-g')}">Nákup a prodej · Detailing</a>
      <a class="mg-footer__link" href="${U(p, h + '#sluzby-g')}">Fólie a polepy · Pneuservis</a>
    </div>
    <div class="mg-footer__col">
      <strong class="mg-footer__h">Kontakt</strong>
      <a class="mg-footer__link mg-footer__link--strong" href="${TEL_HREF}">${TEL_TEXT}</a>
      <a class="mg-footer__link" href="mailto:info@matlgroup.cz">info@matlgroup.cz</a>
      <span class="mg-footer__txt">Opatovická 8, Rajhradice</span>
      <span class="mg-footer__txt">Po–Pá 8:00–17:00</span>
    </div>
    <div class="mg-footer__col">
      <strong class="mg-footer__h">Sledujte nás</strong>
      ${social()}
    </div>
  </div>
  <div class="mg-footer__bottom">
    <span>© 2026 Matl Group s.r.o. · IČO/DIČ všech subjektů (DOPLNIT) · <a href="${U(p, 'ochrana-osobnich-udaju.html')}">Ochrana osobních údajů</a> · <a href="${U(p, 'zasady-cookies.html')}">Zásady cookies</a> · <a href="#" data-cookies-open="">Nastavení cookies</a></span>
    <span>web: podpis vývojáře</span>
  </div>
</footer>`;
}

/* ---------- patička mobil ---------- */
function footerm(p) {
  const h = p.home;
  return `<footer class="mg-footerm${p.footermClass}">
  <div class="mg-footerm__wrap">
    <div class="mg-footerm__col" style="gap:6px;">
      <img class="mg-footerm__logo" src="${U(p, LOGO_WHITE)}" alt="Matl Automotive Group">
      <span class="mg-footerm__tag">Jedna skupina, tři firmy pod jednou střechou:<br>Sežeňkáru.cz · Ochranné vosky · Matl Group</span>
    </div>
    <div class="mg-footerm__cols">
      <div class="mg-footerm__col">
        <strong class="mg-footerm__h">Služby</strong>
        <a class="mg-footerm__link" href="${U(p, 'Antikoroze.dc.html')}">Antikorozní ochrana</a>
        <a class="mg-footerm__link" href="${U(p, 'Preprava.dc.html')}">Přeprava vozidel</a>
        <a class="mg-footerm__link" href="${U(p, h + '#sluzby-m')}">Nákup a prodej · Detailing</a>
        <a class="mg-footerm__link" href="${U(p, h + '#sluzby-m')}">Fólie a polepy · Pneuservis</a>
      </div>
      <div class="mg-footerm__col">
        <strong class="mg-footerm__h">Kontakt</strong>
        <a class="mg-footerm__link mg-footerm__link--strong" href="${TEL_HREF}">${TEL_TEXT}</a>
        <a class="mg-footerm__link" href="mailto:info@matlgroup.cz">info@matlgroup.cz</a>
        <span class="mg-footerm__txt">Opatovická 8, Rajhradice</span>
        <span class="mg-footerm__txt">Po–Pá 8:00–17:00</span>
      </div>
    </div>
    ${social(' mg-soc--m')}
    <div class="mg-footerm__bottom">
      <span>© 2026 Matl Group s.r.o. · <a href="${U(p, 'ochrana-osobnich-udaju.html')}">Ochrana osobních údajů</a> · <a href="${U(p, 'zasady-cookies.html')}">Zásady cookies</a> · <a href="#" data-cookies-open="">Nastavení cookies</a></span>
    </div>
  </div>
</footer>`;
}

/* ---------- lišta se souhlasem s cookies ----------
   Markup je ve stránce staticky, ale schovaný přes `hidden`. Zobrazí ho až
   main.js, a jen když souhlas ještě není uložený — kdyby se vkládal až
   JavaScriptem, vracejícím se návštěvníkům by lišta problikla. */
function cookies(p) {
  const cat = (id, name, desc, extra) => `        <div class="mg-cookies__row">
          <label class="mg-switch">
            <input type="checkbox" data-cookie-cat="${id}"${extra}>
            <span class="mg-switch__t"></span><span class="mg-switch__k"></span>
          </label>
          <div>
            <span class="mg-cookies__rowh">${name}</span>
            <p class="mg-cookies__rowt">${desc}</p>
          </div>
        </div>`;

  return `<div class="mg-cookies" data-cookies="" role="dialog" aria-modal="false"
     aria-labelledby="mg-cookies-h" aria-describedby="mg-cookies-t" hidden>
  <div class="mg-cookies__panel">
    <span class="mg-cookies__accent" aria-hidden="true"></span>
    <span class="mg-tex" aria-hidden="true"></span>
    <div class="mg-cookies__in">
      <div class="mg-cookies__text">
        <h2 class="mg-cookies__h" id="mg-cookies-h">Cookies</h2>
        <p class="mg-cookies__t" id="mg-cookies-t">Nezbytné cookies potřebujeme, aby web fungoval. Ty ostatní nám jen ukazují, co lidi na webu zajímá — a zapneme je jen, když nám to dovolíte.
          <a href="${U(p, 'zasady-cookies.html')}">Zásady cookies</a></p>
      </div>
      <div class="mg-cookies__btns">
        <button class="mg-btn mg-btn--red" type="button" data-cookies-all=""><span>Přijmout vše</span></button>
        <button class="mg-btn mg-btn--ghost" type="button" data-cookies-min=""><span>Jen nezbytné</span></button>
        <button class="mg-cookies__more" type="button" data-cookies-prefs="" aria-expanded="false">Nastavení</button>
      </div>
    </div>

    <div class="mg-cookies__prefs" data-cookies-panel="" hidden>
      <div class="mg-cookies__in mg-cookies__in--prefs">
${cat('nezbytne', 'Nezbytné', 'Bez nich web nefunguje — pamatují si třeba tuhle volbu. Nejdou vypnout.', ' checked disabled')}
${cat('analytika', 'Analytické', 'Anonymní statistika návštěvnosti: které stránky lidi čtou a odkud přišli.', '')}
${cat('marketing', 'Marketingové', 'Měření účinnosti reklamy. Zatím je nepoužíváme — kdyby se to změnilo, zeptáme se znovu.', '')}
        <div class="mg-cookies__save">
          <button class="mg-btn mg-btn--dark" type="button" data-cookies-save=""><span>Uložit výběr</span></button>
        </div>
      </div>
    </div>
  </div>
</div>`;
}

module.exports = { NAV: nav, NAVM: navm, FOOTER: footer, FOOTERM: footerm, COOKIES: cookies };
