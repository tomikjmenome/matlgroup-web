import type { Metadata } from 'next';
import { FIRMA } from '@/lib/sluzby';

/* Stránka 404 — přeneseno z web/404.html.

   Má vlastní samostatný vzhled (tmavé pozadí, mřížka, skenovací pruh), který
   nepoužívá nic z site.css. Ve statické verzi měla styly inline v <head>;
   tady jsou v <style> uvnitř komponenty, aby zůstala soběstačná.

   Opraveno oproti statické verzi: odkazy tam mířily na /matlgroup-web/…,
   což byla základní cesta GitHub Pages. Na vlastní doméně by vedly do prázdna. */

export const metadata: Metadata = {
  title: 'Stránka nenalezena',
  robots: { index: false },
};

const STYLY = `
  .mg404{position:relative;z-index:1;min-height:100vh;min-height:100dvh;display:flex;flex-direction:column;
    align-items:center;justify-content:center;text-align:center;padding:20px 24px;
    background:radial-gradient(135% 105% at 50% 26%,#23272c 0%,#141618 58%,#0b0d0e 100%);color:#fff;}
  .mg404__grid{position:fixed;inset:0;background:repeating-linear-gradient(115deg,rgba(255,255,255,.028) 0 2px,transparent 2px 27px);pointer-events:none;z-index:0;}
  .mg404__scan{position:fixed;top:-12%;bottom:-12%;width:36%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.045),transparent);transform:skewX(-14deg);animation:mgScan 6s ease-in-out infinite;pointer-events:none;z-index:0;}
  /* logo má vestavěné prázdné okraje — ořízneme je zápornými marginy (jako v patičce) */
  .mg404__logo{width:min(90%,300px);aspect-ratio:1;object-fit:contain;margin:-80px 0 -68px;filter:drop-shadow(0 8px 22px rgba(0,0,0,.55));}
  .mg404__eyebrow{display:flex;align-items:center;gap:14px;margin:10px 0 0;}
  .mg404__bars{display:flex;gap:6px;}
  .mg404__bars span{width:7px;height:20px;background:#D2232E;transform:skewX(-28deg);}
  .mg404__txt{font:600 clamp(12px,1.6vw,15px) 'Barlow',sans-serif;letter-spacing:3px;color:#c9ccd0;text-transform:uppercase;}
  .mg404__code{position:relative;margin:0;font:italic 900 clamp(96px,20vh,200px)/.9 'Barlow Condensed',sans-serif;letter-spacing:2px;color:#D2232E;user-select:none;}
  .mg404 h1{margin:2px 0 0;font:italic 900 clamp(30px,5vw,54px)/1 'Barlow Condensed',sans-serif;text-transform:uppercase;letter-spacing:1px;}
  .mg404__lead{margin:14px auto 0;max-width:520px;font:400 clamp(15px,2vw,18px)/1.55 'Barlow',sans-serif;color:#c3c6c9;}
  .mg404__actions{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:22px;margin-top:26px;}
  .mg404__btn{display:inline-block;background:#D2232E;color:#fff;font:italic 700 22px 'Barlow Condensed',sans-serif;
    text-transform:uppercase;letter-spacing:1px;padding:16px 34px;transform:skewX(-8deg);
    box-shadow:0 10px 30px rgba(210,35,46,.35);text-decoration:none;transition:background .2s,transform .2s;}
  .mg404__btn:hover{background:#b81c26;transform:skewX(-8deg) translateY(-3px);}
  .mg404__btn span{display:inline-block;transform:skewX(8deg);}
  .mg404__btn--ghost{background:#101113;box-shadow:none;}
  .mg404__btn--ghost:hover{background:#1c1f22;transform:skewX(-8deg) translateY(-3px);}
  .mg404__foot{margin-top:28px;font:500 14px 'Barlow',sans-serif;color:#8a8d90;letter-spacing:.3px;}
  .mg404__foot a{color:#c3c6c9;text-decoration:none;}
  .mg404__foot a:hover{color:#fff;}
  @media (prefers-reduced-motion:reduce){ .mg404__scan{display:none;} }
`;

export default function NotFound() {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: STYLY }} />
      <div className="mg404__grid" />
      <div className="mg404__scan" />
      <div className="mg404">
        <img
          className="mg404__logo"
          src="/assets/media/e50ef4c6-83f6-4ae4-a96a-efd81e74224e.png"
          alt="Matl Automotive Group"
        />
        <div className="mg404__eyebrow">
          <span className="mg404__bars">
            <span />
            <span />
            <span />
          </span>
          <span className="mg404__txt">Matl Automotive Group · Rajhradice u Brna</span>
        </div>
        <div className="mg404__code">404</div>
        <h1>Tady jsme zajeli mimo trasu</h1>
        <p className="mg404__lead">
          Stránka, kterou hledáte, neexistuje nebo byla přesunuta. Nevadí — vraťte se na hlavní
          stránku a najdeme, co potřebujete.
        </p>
        <div className="mg404__actions">
          <a className="mg404__btn" href="/">
            <span>← Zpět na úvod</span>
          </a>
          <a className="mg404__btn mg404__btn--ghost" href={FIRMA.telHref}>
            <span>Zavolat {FIRMA.telText}</span>
          </a>
        </div>
        <p className="mg404__foot">
          Nebo přejděte rovnou na <a href="/#sluzby-g">Služby</a> · <a href="/galerie">Galerie</a> ·{' '}
          <a href="/#kontakt-g">Kontakt</a>
          <br />
          {FIRMA.ulice}, {FIRMA.psc} {FIRMA.obec}
        </p>
      </div>
    </>
  );
}
