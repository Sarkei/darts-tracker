/**
 * LeerIllustration — die Bildsprache für leere Bereiche.
 *
 * **Warum überhaupt:** Eine leere Karte mit dem Satz „Noch keine Einträge" ist eine
 * Sackgasse. Jede App bekommt deshalb ein eigenes Zeichen, das den Zweck des Bereichs
 * zeigt, bevor Daten da sind — dasselbe Zeichen in allen Apps wäre so nichtssagend wie
 * ein grauer Kasten.
 *
 * **Technik:** reines SVG, keine Bilddateien. Pfade sind handgeschrieben auf einem
 * 96×96-Raster. Strichstärke 2,4, runde Enden; die Farbe kommt aus `currentColor`,
 * die Fläche aus `--accent-soft`, damit Hell- und Dunkelmodus automatisch stimmen.
 * Nichts hier ist animiert außer einem sehr langsamen Puls auf dem innersten Punkt —
 * das Signal „hier passiert noch nichts, du bist dran".
 *
 * Verwendung:
 *   <LeerIllustration motiv="darts" />
 *   <LeerIllustration motiv="kueche" groesse={120} />
 */

import type { ReactNode } from 'react';

export type Motiv =
  | 'darts'
  | 'kueche'
  | 'auto'
  | 'hantel'
  | 'dokument'
  | 'kita'
  | 'sport'
  | 'geld'
  | 'kamera'
  | 'suche';

const PFADE: Record<Motiv, ReactNode> = {
  // Dartscheibe: drei Ringe, ein Pfeil im Doppel
  darts: (
    <>
      <circle cx="40" cy="44" r="26" />
      <circle cx="40" cy="44" r="16" />
      <circle cx="40" cy="44" r="6" />
      <path d="M40 44 L66 18" />
      <path d="M66 18 l6 -2 -2 6 z" />
      <path d="M62 22 l5 5" />
      <circle cx="40" cy="44" r="1.6" className="leer-punkt" />
    </>
  ),
  // Topf mit Dampf
  kueche: (
    <>
      <path d="M22 48 h44 v14 a10 10 0 0 1 -10 10 H32 a10 10 0 0 1 -10 -10 z" />
      <path d="M18 48 h52" />
      <path d="M34 38 c0 -6 6 -6 6 -12" />
      <path d="M46 38 c0 -6 6 -6 6 -12" />
      <circle cx="44" cy="18" r="1.6" className="leer-punkt" />
    </>
  ),
  // Auto von vorn mit zwei Sitzen
  auto: (
    <>
      <path d="M18 58 v-8 l8 -14 h28 l8 14 v8 z" />
      <path d="M26 36 l4 -8 h20 l4 8" />
      <circle cx="30" cy="64" r="5" />
      <circle cx="54" cy="64" r="5" />
      <path d="M14 50 h56" />
      <circle cx="44" cy="44" r="1.6" className="leer-punkt" />
    </>
  ),
  // Hantel
  hantel: (
    <>
      <path d="M30 40 v16 M38 32 v32 M46 32 v32 M54 40 v16" />
      <path d="M22 44 h60" />
      <circle cx="44" cy="48" r="1.6" className="leer-punkt" />
    </>
  ),
  // Dokument mit Ecke und Zeilen
  dokument: (
    <>
      <path d="M28 18 h26 l14 14 v46 H28 z" />
      <path d="M54 18 v14 h14" />
      <path d="M36 44 h24 M36 54 h24 M36 64 h14" />
      <circle cx="44" cy="34" r="1.6" className="leer-punkt" />
    </>
  ),
  // Sonne über Haus — Kita
  kita: (
    <>
      <path d="M22 62 v-20 l22 -16 22 16 v20 z" />
      <path d="M36 62 v-14 h16 v14" />
      <circle cx="66" cy="24" r="8" />
      <circle cx="44" cy="38" r="1.6" className="leer-punkt" />
    </>
  ),
  // Puck mit Schläger
  sport: (
    <>
      <ellipse cx="44" cy="56" rx="20" ry="7" />
      <path d="M24 56 v6 a20 7 0 0 0 40 0 v-6" />
      <path d="M50 20 l20 14 -16 6" />
      <circle cx="44" cy="50" r="1.6" className="leer-punkt" />
    </>
  ),
  // Münzstapel
  geld: (
    <>
      <ellipse cx="44" cy="58" rx="20" ry="6" />
      <path d="M24 58 v-10 M64 58 v-10" />
      <ellipse cx="44" cy="48" rx="20" ry="6" />
      <path d="M24 48 v-10 M64 48 v-10" />
      <ellipse cx="44" cy="38" rx="20" ry="6" />
      <circle cx="44" cy="30" r="1.6" className="leer-punkt" />
    </>
  ),
  // Kameraobjektiv
  kamera: (
    <>
      <rect x="18" y="34" width="52" height="34" rx="7" />
      <circle cx="44" cy="51" r="12" />
      <circle cx="44" cy="51" r="5" />
      <path d="M34 34 l4 -8 h12 l4 8" />
      <circle cx="60" cy="42" r="1.6" className="leer-punkt" />
    </>
  ),
  // Lupe ohne Treffer
  suche: (
    <>
      <circle cx="40" cy="40" r="18" />
      <path d="M53 53 l16 16" />
      <path d="M33 40 h14" />
      <circle cx="40" cy="40" r="1.6" className="leer-punkt" />
    </>
  ),
};

export function LeerIllustration({
  motiv,
  groesse = 96,
}: {
  motiv: Motiv;
  groesse?: number;
}) {
  return (
    <svg
      className="leer-bild"
      width={groesse}
      height={groesse}
      viewBox="0 0 96 96"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="44" cy="46" r="34" className="leer-bild__flaeche" stroke="none" />
      {PFADE[motiv]}
    </svg>
  );
}
