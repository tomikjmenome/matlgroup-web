# MatlGroup — pokyny pro práci na webu

## 0. Kde se právě pracuje — ČTI JAKO PRVNÍ

Web běží na **Next.js 16 (App Router, TypeScript)** v `src/`.

Původní statická verze (`web/`) a její generátory (`tools/`) byly po migraci
smazány. Když potřebuješ nahlédnout, jak něco vypadalo dřív, je to v historii:
`git show 5184478:web/index.html`

```
npm run dev         # vývoj na portu 5500
npm run build       # produkční build (output: standalone, viz AI-PLAN.md)
npm run typecheck   # tsc --noEmit
```

Struktura:

| Kde | Co |
|---|---|
| `src/app/` | stránky (routy odpovídají mapě přesměrování §22.2) |
| `src/components/` | sdílené bloky — navigace, patička, postup, sekce podstránky |
| `src/lib/sluzby.ts` | registr služeb — JEDINÝ zdroj pravdy o tom, co web nabízí |
| `src/lib/galerie.ts` | datová vrstva galerie — **čte z databáze**, funkce jsou asynchronní |
| `src/data/galerie.json` | už NENÍ zdroj pravdy, slouží jen jako podklad pro `npm run db:seed` |
| `src/db/` | schéma, migrace a seed (Postgres + Drizzle) |
| `src/app/admin/` | admin panel — přihlášení a rozcestník |
| `public/assets/` | CSS, JS a média — servírují se beze změny |

Dvě věci, které se snadno rozbijí:

- **Styly zůstávají v `public/assets/css` a linkují se v `layout.tsx`.**
  Nepřepisovat do Tailwindu — design systém je hotový a odladěný. **Tailwind
  se nepřidává ani na admin panel**, i když s ním `AI-PLAN.md` počítal: admin
  bere `.mg-form` a `.mg-btn` ze `site.css` a `src/app/admin/admin.css` řeší
  jen rozvržení. Druhý styling by vzhled rozdvojil.
- **Původní `main.js` sahá přímo do DOMu** (reveal animace, slideshow, filtry
  galerie). Musí se načítat přes `next/script` se `strategy="afterInteractive"`,
  jinak rozbije hydrataci. A **nikdy neodstraňuj z DOMu uzel, který vyrenderoval
  React** — přes stav ano, přes `el.remove()` ne; React pak spadne na
  `NotFoundError` při prvním překreslení.

---

## 0.05 Databáze

Postgres 17 běží **nativně** (služba `postgresql-x64-17`), ne v Dockeru —
Docker Desktop se na tomhle stroji nerozběhl. `docker-compose.yml` v repu
zůstává pro pozdější nasazení na VPS.

```
npm run db:migrate   # spustí migrace z src/db/migrations
npm run db:seed      # naplní služby, značky, galerii a admin účet
npm run db:studio    # prohlížeč dat
```

`psql.exe` je v `C:\Program Files\PostgreSQL\17\bin\`, v PATH není.
Připojení a přihlášení do adminu drží `.env` (v `.gitignore`).

**Stránky, které sahají do databáze, nesmí být předgenerované.** `/galerie`,
`/galerie/[slug]` a `sitemap.xml` mají proto `export const dynamic =
'force-dynamic'`. Bez toho by se obsah zmrazil při buildu (úprava v adminu by
se na webu neprojevila) a build v Dockeru by spadl, protože při něm databáze
neběží. Ověřuj to buildem — v přehledu routů musí být `ƒ`, ne `○` nebo `●`.

---

## 0.1 Testy

```
npm test           # kalkulačka přepravy — čistá logika, bez sítě
npm run test:trasa # živé API mapové služby, potřebuje síť
```

Testy kalkulačky přežily úklid po migraci schválně: skript
`public/assets/js/kalkulacka.js` běží dál a je to jediné místo na webu, kde se
počítají peníze. Když do něj saháš, pusť `npm test`.

Odkazy se už nekontrolují skriptem (`check-links.js` patřil ke statické verzi).
Next hlídá neexistující routy sám při buildu, ale odkazy skládané v JS za běhu
nekontroluje nikdo — přesně tam se po migraci schoval odkaz z kalkulačky do
poptávky, který mířil na starou adresu. Když měníš adresy, projdi i `.js`
v `public/assets/js/`.

---

## 1. Jednotný pocit z webu — tohle je závazné

Návštěvník má mít dojem, že prochází **jednou aplikací**, ne sadou stránek od
různých lidí. Nedělej novou variantu něčeho, co už existuje. Když ti něco
chybí, rozšiř sdílenou komponentu — ať se změna propíše všude.

### 1.1 Sekce „jak to probíhá" = VŽDY slideshow

Každá podstránka služby má sekci s postupem. **Nikdy se nepíše jako odstavce
ani jako vlastní markup.** Používá se komponenta `src/components/Postup.tsx`.

Na stránce se jen předá obsah:

```tsx
const postup: PostupData = {
  kotva: 'postup',
  sekceClass: 'mg-sec--dark',   // podle střídání pozadí, viz 1.3
  label: 'JAK TO PROBÍHÁ',
  h2: 'Od telefonu po předání',
  interval: 9000,               // volitelné, výchozí 9000 ms
  kroky: [
    { h: 'Ozvete se', zalozka: 'Poptávka', t: '…' },
    { h: 'Naložíme',  zalozka: 'Nakládka', t: '…',
      foto: '/assets/media/xy.jpg', alt: 'Nakládka vozidla' },
  ],
};

<Postup data={postup} />
```

Chování (překlikávání, autoplay po doscrollování, pauza pod kurzorem, swipe,
klávesnice, ARIA) obsluhuje `[data-slides]` v `public/assets/js/main.js` — je
obecné a na obsahu nezávislé. Vzhled je `.mg-slides` v `site.css`. Kroky bez
fotky dostanou obřího ducha čísla kroku, takže sekce vypadá hotově i bez
fotodokumentace od klienta.

Živé příklady: `src/app/sluzby/antikoroze/page.tsx` (5 kroků)
a `src/app/sluzby/preprava-vozidel/page.tsx` (4 kroky).

Podobně existují i ostatní opakující se bloky podstránky — `Hero`, `Dlazdice`,
`GalerieCta`, `Faq`, `CtaPoptavka`, `CenikNaDotaz` v `src/components/Sekce.tsx`
a `DalsiSluzby` v `Postup.tsx`. Než něco napíšeš znovu, mrkni tam.

### 1.2 Animace — jeden slovník pro celý web

Nezaváděj nové animační jazyky. K dispozici je tohle a stačí to:

| Co chceš | Jak |
|---|---|
| Blok nabíhá při doscrollování | `data-reveal` na `.mg-wrap` (nebo `data-reveal="left"` / `"right"`) |
| Prvky ve skupině jedou po sobě | `data-reveal-po` na rodiče — potomci po 0,075 s, strop 0,6 s |
| Vstup hero na podstránce | `data-heroline` na kicker, h1, lead a blok tlačítek |
| Odpočet čísla | `data-cnum="<číslo>"` |

Společné hodnoty — drž se jich, ať nikde nic „nejede jinak":

- náběh obsahu **0,55–0,7 s**, `cubic-bezier(.22,1,.36,1)`
- hover a drobné stavy **0,3 s ease**
- posun při náběhu **20–28 px** zdola
- `prefers-reduced-motion` se respektuje **vždy**; `main.js` má na začátku
  `var reduce = matchMedia(...)`, CSS animace vypínej v `@media`

**Pozor na pojistku v reveal kódu.** Má odemknout obsah, který by kvůli
rychlému scrollu nebo skoku na kotvu zůstal neviditelný — ale sahá **jen na
prvky, které jsou zrovna na obrazovce**. Kdyby odemkla vše, sekce pod ohybem
by po doscrollování jen naskočily bez animace (přesně tahle chyba tu jednou
byla a projevovala se na celém webu).

### 1.3 Střídání pozadí sekcí

Dvě sekce se stejným pozadím **nesmí** stát vedle sebe — splynou v jeden blok
a stránka ztratí rytmus. Platí i pro dvojici hero + první sekce a pro
CTA + patičku.

K dispozici: `.mg-sec` (bílá) · `.mg-sec--alt` (#F7F7F5) · `.mg-sec--dark`
(#101113).

Poslední sekce před patičkou musí být světlá, jinak CTA, sekce a patička
splynou do jedné černé plochy. `.mg-more` je tmavé samo o sobě, takže na
světlé sekci funguje jako kontrastní pruh.

Kontrola: v konzoli projít `header, section, footer` a porovnat
`backgroundColor` sousedů.

### 1.4 Pořadí sekcí na podstránce služby

Napřed **co a jak umíme**, teprve pak **cena**. Cenová sekce (ceník nebo
kalkulačka) patří **na konec, hned vedle CTA s poptávkou** — návštěvník
z výsledku pokračuje rovnou k poptávce, nemusí nikam scrollovat zpátky.
Postup („jak to probíhá") naopak skoro nahoru, hned za úvodní přehled.

Referenční pořadí, včetně pozadí (vzor: `src/app/sluzby/preprava-vozidel/page.tsx`):

```
1  hero                     TMAVÉ
2  co umíme / co převezeme  bílá
3  jak to probíhá           TMAVÁ   ← slideshow, viz 1.1
4  důvěra (pojištění, …)    bílá
5  ceník / kalkulačka       šedá
6  CTA poptávka             TMAVÉ
7  další služby             bílá    ← odděluje CTA od patičky
   patička                  TMAVÁ
```

Položky v navigaci drž **ve stejném pořadí jako sekce** — skládá je `navSluzby()`
v `src/components/Stranka.tsx`.

Odkazy na poptávku míří na `poptavka.html?sluzba=<slug>#formular` —
`#formular` je podstatný, bez něj návštěvník přistane na začátku stránky
a formulář musí hledat.

### 1.5 Komponenty, které už existují

Než něco napíšeš, mrkni do `site.css`: `mg-phero`, `mg-sec`, `mg-prose`,
`mg-more` (+ `mg-more--4`), `mg-slides`, `mg-price`, `mg-faq`, `mg-cta`,
`mg-form` / `mg-field` / `mg-check`, `mg-notice`, `mg-empty`, `mg-ba`
(before/after), `mg-kalk`, `mg-btn` (`--red` / `--dark` / `--ghost`,
`--md` / `--lg` / `--block`).

Nikdy nedávej rozvržení do `style="grid-template-columns:…"` — inline zápis
přebije media query a na telefonu zůstane rozsypaný layout. Udělej modifikátor
(vzor: `.mg-more--4`).

---

## 2. Obsah

- Web je **jen česky**. DE/EN je fáze 2.
- **Nevymýšlej si fakta o firmě.** Co není v `matlgroup-web-plan.md` §24
  (ověřené ceníky a postupy) nebo už na webu, označ
  `<!-- TODO-OBSAH: … -->` a napiš, co má dodat klient.
- Žádné „lorem ipsum", „Sample Title" ani „Ukázka nadpisu" — na starých webech
  klienta se to dostalo do ostrého provozu a působí to mizerně.
- Ceny se uvádějí **bez DPH** (tak jsou vedené všechny ceníky).
- U orientačních cen musí být vidět, že orientační jsou, a nesmí se pro ně
  generovat schema.org `Offer`.

## 3. Stavy rozhraní

Loading, prázdno, chyba, výpadek — součást definice hotového. Chybová hláška
je česky a lidsky, nikdy technická. Když stránka závisí na externí službě,
musí existovat cesta bez ní (vzor: kalkulačka nabídne ruční zadání km).

## 4. Mobil

70–80 % návštěv. Dotykové cíle ≥ 44 px, žádný vodorovný posuv na 390 px,
`inputmode` u číselných polí. Okno v testovacím Chrome nejde zmenšit — ověřuj
přes `<iframe>` s pevnou šířkou, media query se řídí jeho viewportem.

Chrome ve **skryté kartě mrazí animace** (`currentTime` stojí). Nevyvozuj
z toho, že animace nefunguje — projeď ji přes Web Animations API
(`el.getAnimations()[0].currentTime = 300`) nebo `finish()`.

## 5. Git

Konvenční prefixy (`feat:`, `fix:`, `chore:`), commit po logických celcích,
česky. Nasazení na `gh-pages` **jen na výslovné vyžádání** uživatele.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
