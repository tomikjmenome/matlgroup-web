import type { NextConfig } from 'next';

/* Přesměrování ze starých webů — matlgroup-web-plan.md §22.2.
   Cesty jsou host-agnostické schválně: jakmile staré domény budou mířit na
   tenhle server, začnou fungovat samy. Na novém webu žádná z těchhle cest
   neexistuje, takže mapování nemůže nic přebít.

   POZOR (plán §22.2): Google při vyhodnocování přesměrování ignoruje #kotvu.
   Ceník antikoroze byl na starém webu vstupní branou pro hodně návštěvníků,
   proto má dostat vlastní URL /sluzby/antikoroze/cenik, ne jen kotvu.
   TODO: až vznikne samostatná stránka ceníku, přepsat sem cíl. */
const stareWeby = [
  // sezenkaru.cz
  ['/index.php', '/'],
  ['/index.php/kontakt', '/kontakt'],
  ['/index.php/pneuservis/sluzby-pneuservisu', '/sluzby/pneuservis'],
  ['/index.php/pneuservis/cenik-pneuservisu', '/sluzby/pneuservis'],
  ['/index.php/cisteni-vozidel/kompletni-cisteni', '/sluzby/cisteni-a-detailing'],
  ['/index.php/cisteni-vozidel/cenik-cisteni-interieru', '/sluzby/cisteni-a-detailing'],
  ['/index.php/cisteni-vozidel/cenik-cisteni-exterieru', '/sluzby/cisteni-a-detailing'],
  // ochranapodvozkuvoskem.cz
  ['/index.php/cenik', '/sluzby/antikoroze'],
  ['/index.php/o-nas', '/o-nas'],
  ['/index.php/o-nas/priprava-pred-aplikaci', '/sluzby/antikoroze'],
  ['/index.php/o-nas/ukazky', '/galerie'],
  ['/index.php/vozidla/nova-a-sportovni', '/sluzby/antikoroze'],
  ['/index.php/vozidla/ojeta-a-historicka', '/sluzby/antikoroze'],
  ['/index.php/vozidla/terenni-a-dodavky', '/sluzby/antikoroze'],
  ['/index.php/vozidla/obytna-a-karavany', '/sluzby/antikoroze'],
  ['/images/Cenik_2026.pdf', '/sluzby/antikoroze'],
] as const;

const nextConfig: NextConfig = {
  /* AI-PLAN.md §: standalone kvůli Dockeru a self-hostingu */
  output: 'standalone',
  poweredByHeader: false,

  experimental: {
    serverActions: {
      /* Fotky do galerie se nahrávají server akcí a ta má výchozí strop
         těla 1 MB — fotka z mobilu se do něj nevejde a upload spadl na
         „Body exceeded 1 MB limit" dřív, než se k němu vůbec dostala
         kontrola v src/lib/storage.ts.

         Hodnota musí být VYŠŠÍ než limit v storage.ts (12 MB), protože se do
         těla počítají i hranice multipartu a ostatní pole formuláře —
         dokumentace doporučuje nechat 10–20 kB rezervy. Aby uživatel dostal
         českou hlášku místo pádu, musí odmítnout velkou fotku storage.ts,
         ne tenhle strop. */
      bodySizeLimit: '13mb',
    },
  },

  async redirects() {
    return stareWeby.map(([source, destination]) => ({
      source,
      destination,
      /* Plán §20 mluví o 301, tohle vrací 308 — a je to správně, neopravovat.
         Next používá 308 záměrně: 301 některé prohlížeče překlápěly na GET
         bez ohledu na původní metodu, 308 metodu zachovává. Vyhledávače
         berou 308 jako trvalé stejně jako 301. Kdyby to někdy vadilo
         starému klientovi, jde místo `permanent` použít `statusCode: 301`
         (obojí naráz ne). Ověřeno v dokumentaci Next 16, ne po paměti. */
      permanent: true,
    }));
  },
};

export default nextConfig;
