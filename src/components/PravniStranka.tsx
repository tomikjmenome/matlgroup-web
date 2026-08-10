import Stranka from '@/components/Stranka';
import { FIRMA } from '@/lib/sluzby';

/* Sdílená kostra právních stránek — přeneseno z web/ochrana-osobnich-udaju.html
   a web/zasady-cookies.html. Obě stránky byly totožné až na nadpis a jednu větu,
   takže mají společnou šablonu.

   TODO-OBSAH: obě stránky jsou zatím jen zástupné. Konečné znění potvrdí
   právník nebo klient — do té doby je to na webu vidět jako upozornění,
   ne jako hotový text, který by někdo mohl brát vážně. */

export default function PravniStranka({ h1, todo }: { h1: string; todo: string }) {
  const nav = [{ text: '← Zpět na úvod', href: '/', nahoru: true }];

  return (
    <Stranka odkazy={nav}>
      <section className="mg-sec">
        <div className="mg-wrap">
          <h1
            style={{
              margin: '0 0 18px',
              font: "italic 900 44px/0.95 'Barlow Condensed',sans-serif",
              textTransform: 'uppercase',
            }}
          >
            {h1}
          </h1>

          <div className="mg-notice">
            <div>
              <span className="mg-notice__h">Text připravujeme</span>
              <p className="mg-notice__t">{todo}</p>
            </div>
          </div>

          <div className="mg-prose">
            <p>
              Do té doby se na nás obraťte přímo:{' '}
              <a href={`mailto:${FIRMA.email}`}>{FIRMA.email}</a> ·{' '}
              <a href={FIRMA.telHref}>{FIRMA.telText}</a>
            </p>
            <p>
              {FIRMA.ulice}, {FIRMA.psc} {FIRMA.obec}
            </p>
          </div>
        </div>
      </section>
    </Stranka>
  );
}
