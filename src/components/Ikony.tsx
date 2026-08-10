/* Ikony přenesené z tools/partials.js — tvary zůstávají beze změny. */

export const IkonaTelefon = () => (
  <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor">
    <path d="M6.6 10.8a15.5 15.5 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.58 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1 11.4 11.4 0 0 0 .58 3.6 1 1 0 0 1-.25 1z" />
  </svg>
);

const IkonaIG = () => (
  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4.2" />
    <circle cx="17.4" cy="6.6" r="1.2" fill="currentColor" stroke="none" />
  </svg>
);

const IkonaFB = () => (
  <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor">
    <path d="M13.5 21v-7.2h2.4l.36-2.8H13.5V9.2c0-.81.23-1.36 1.39-1.36h1.48V5.35c-.26-.03-1.14-.11-2.16-.11-2.14 0-3.61 1.31-3.61 3.71v2.05H8.2v2.8h2.4V21h2.9z" />
  </svg>
);

const IkonaWA = () => (
  <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2a9.9 9.9 0 0 0-8.55 14.9L2 22l5.25-1.38A9.9 9.9 0 1 0 12 2zm0 18.1a8.1 8.1 0 0 1-4.13-1.13l-.3-.18-3.06.8.82-2.99-.2-.31A8.14 8.14 0 1 1 12 20.1zm4.46-6.07c-.24-.12-1.44-.71-1.66-.79s-.39-.12-.55.12-.63.79-.77.95-.28.18-.53.06a6.65 6.65 0 0 1-1.96-1.21 7.35 7.35 0 0 1-1.35-1.68c-.14-.24 0-.37.11-.5s.24-.28.37-.42a1.68 1.68 0 0 0 .24-.41.45.45 0 0 0 0-.43c-.06-.12-.55-1.32-.75-1.81s-.4-.42-.55-.42h-.47a.9.9 0 0 0-.65.3 2.72 2.72 0 0 0-.85 2 4.72 4.72 0 0 0 1 2.52 10.85 10.85 0 0 0 4.15 3.67 14 14 0 0 0 1.39.51 3.35 3.35 0 0 0 1.53.1 2.5 2.5 0 0 0 1.64-1.16 2 2 0 0 0 .14-1.16c-.06-.1-.22-.16-.46-.28z" />
  </svg>
);

export function Socialni({ mobil = false }: { mobil?: boolean }) {
  return (
    <div className={`mg-soc${mobil ? ' mg-soc--m' : ''}`}>
      <a href="https://www.instagram.com/matl.group/" target="_blank" rel="noopener" aria-label="Instagram">
        <IkonaIG />
      </a>
      <a href="https://www.facebook.com/sezenkarucz/?locale=cs_CZ" target="_blank" rel="noopener" aria-label="Facebook">
        <IkonaFB />
      </a>
      <a href="https://wa.me/420732760085" target="_blank" rel="noopener" aria-label="WhatsApp">
        <IkonaWA />
      </a>
    </div>
  );
}
