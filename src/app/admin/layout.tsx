import type { Metadata } from 'next';

import './admin.css';

export const metadata: Metadata = {
  title: 'Správa webu',
  /* Admin nemá co dělat ve vyhledávačích. Přihlášení ho stejně nepustí dál,
     ale indexovaná přihlašovací stránka je zbytečná pozvánka. */
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  /* Schválně jen průchod: rozvržení s bočním pruhem má až skupina (panel),
     aby se do něj nezabalilo přihlášení a vynucená změna hesla. */
  return children;
}
