# MatlGroup — pokyny pro práci na webu

Statický web v `web/`, žádný build systém kromě vlastních skriptů v `tools/`.
Next.js scaffold z `AI-PLAN.md` se zatím nestaví.

```
node tools/build.js          # vloží sdílené bloky do stránek — po KAŽDÉ úpravě tools/
node tools/check-links.js    # žádný interní odkaz ani kotva nesmí mířit do prázdna
node tools/test-kalkulacka.js
node tools/test-trasa.js     # živé API, potřebuje síť
```

> `node tools/build.js --check` na Windows hlásí falešné poplachy — soubory
> v pracovní kopii mají CRLF, generátor zapisuje LF, takže bajtové porovnání
> selže i u nezměněného obsahu. Používej `node tools/build.js` a pak prázdný
> `git diff`.

---

## 1. Jednotný pocit z webu — tohle je závazné

Návštěvník má mít dojem, že prochází **jednou aplikací**, ne sadou stránek od
různých lidí. Nedělej novou variantu něčeho, co už existuje. Když ti něco
chybí, rozšiř sdílenou komponentu — ať se změna propíše všude.

### 1.1 Sekce „jak to probíhá" = VŽDY slideshow

Každá podstránka služby má sekci s postupem. **Nikdy se nepíše jako odstavce
ani jako vlastní markup.** Používá se sdílená šablona `tools/slides.js`.

Postup:

1. do `tools/pages.js` k dané stránce přidej klíč `postup`:

   ```js
   postup: {
     kotva: 'postup',
     sekceClass: 'mg-sec--dark',      // podle střídání pozadí, viz 1.3
     label: 'JAK TO PROBÍHÁ',
     h2: 'Od telefonu po předání',
     interval: 9000,                   // volitelné
     kroky: [
       { h: 'Ozvete se', zalozka: 'Poptávka', t: '…' },
       { h: 'Naložíme',  zalozka: 'Nakládka', t: '…',
         foto: 'assets/media/xy.jpg', alt: 'Nakládka vozidla' },
     ],
   }
   ```

2. do stránky vlož jen značky — nic mezi ně nepiš, build to přepíše:

   ```html
   <!-- MG:POSTUP -->
   <!-- /MG:POSTUP -->
   ```

3. spusť `node tools/build.js`

Chování (překlikávání, autoplay po doscrollování, pauza pod kurzorem, swipe,
klávesnice, ARIA) obsluhuje `[data-slides]` v `assets/js/main.js` — je obecné
a na obsahu nezávislé. Vzhled je `.mg-slides` v `site.css`. Kroky bez fotky
dostanou obřího ducha čísla kroku, takže sekce vypadá hotově i bez
fotodokumentace od klienta.

Živý příklad: `Preprava.dc.html`. Referenční je i smazaná verze antikoroze —
`git show 5cc18fe^:web/Antikoroze.dc.html`.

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

Referenční pořadí, včetně pozadí (vzor: `Preprava.dc.html`):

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

Položky v navigaci (`tools/pages.js`) drž **ve stejném pořadí jako sekce**.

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
