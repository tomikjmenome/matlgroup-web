import type { Metadata } from 'next';
import PravniStranka from '@/components/PravniStranka';

export const metadata: Metadata = {
  title: 'Ochrana osobních údajů',
  description: 'Zásady zpracování osobních údajů — Matl Automotive Group, Rajhradice u Brna.',
  alternates: { canonical: '/ochrana-osobnich-udaju' },
  robots: { index: false },
};

export default function OchranaOsobnichUdaju() {
  return (
    <PravniStranka
      h1="Ochrana osobních údajů"
      todo="Kompletní text zásad zpracování osobních údajů (GDPR) sem doplníme, jakmile ho potvrdí právník. Nechceme na web dávat obecnou šablonu, která by neodpovídala tomu, jak s údaji doopravdy nakládáme."
    />
  );
}
