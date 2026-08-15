import 'server-only';

import { cache } from 'react';
import { redirect } from 'next/navigation';

import { nactiSession, type PrihlasenyUzivatel } from './session';

/* ============================================================
   Data Access Layer — skutečná kontrola přihlášení.

   Dokumentace Next 16 na tom trvá: `proxy.ts` běží na každém requestu
   včetně přednačítaných routů, takže se v něm smí jen kouknout na cookie
   (optimistická kontrola). Autorizace musí být co nejblíž datům — tady.

   `cache()` z Reactu memoizuje výsledek v rámci jednoho renderu, takže
   deset komponent, které se zeptají „kdo je přihlášený", vyvolá jediný
   dotaz do databáze.
   ============================================================ */

export const verifySession = cache(async (): Promise<PrihlasenyUzivatel | null> => {
  return nactiSession();
});

/** Vyhodí na login, když nikdo není přihlášený. Pro stránky /admin/*. */
export const vyzadujPrihlaseni = cache(async (): Promise<PrihlasenyUzivatel> => {
  const uzivatel = await verifySession();

  if (!uzivatel) {
    redirect('/admin/login');
  }

  /* Vynucená změna hesla při prvním přihlášení (AI-PLAN §M6). Pustit
     takového uživatele do adminu by to pravidlo obešlo. */
  if (uzivatel.mustChangePassword) {
    redirect('/admin/zmena-hesla');
  }

  return uzivatel;
});

/** Role, které smí měnit obsah. Editor smí, čtenáře zatím nemáme. */
export const MUZE_UPRAVOVAT = ['superadmin', 'admin', 'editor'] as const;

/** Jen správci — správa uživatelů a nastavení. */
export const MUZE_SPRAVOVAT = ['superadmin', 'admin'] as const;

export async function maRoli(role: readonly PrihlasenyUzivatel['role'][]) {
  const uzivatel = await verifySession();
  return !!uzivatel && role.includes(uzivatel.role);
}
