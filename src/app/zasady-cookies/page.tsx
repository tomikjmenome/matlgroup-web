import type { Metadata } from 'next';
import PravniStranka from '@/components/PravniStranka';

export const metadata: Metadata = {
  title: 'Zásady cookies',
  description: 'Zásady používání cookies — Matl Automotive Group, Rajhradice u Brna.',
  alternates: { canonical: '/zasady-cookies' },
  robots: { index: false },
};

export default function ZasadyCookies() {
  return (
    <PravniStranka
      h1="Zásady cookies"
      todo="Kompletní text zásad používání cookies sem doplníme, jakmile ho potvrdí právník. Web zatím nepoužívá nic, co by souhlas vyžadovalo — proto tu není ani lišta se souhlasem."
    />
  );
}
