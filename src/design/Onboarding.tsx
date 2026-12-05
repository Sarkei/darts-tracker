/**
 * Onboarding — drei Schritte, einmal gezeigt, danach weg.
 *
 * **Warum keine Tour mit Overlays:** Eine Führung, die den Bildschirm abdunkelt und
 * Sprechblasen über Knöpfe legt, wird weggeklickt, ohne gelesen zu werden — und sie
 * verdeckt genau das, was man lernen soll. Stattdessen steht auf der Startseite eine
 * Karte mit den drei ersten Handgriffen; sie verschwindet dauerhaft, sobald man sie
 * einmal erledigt oder geschlossen hat.
 *
 * **Speicherung:** `localStorage` unter `onboarding.<schluessel>` mit Version. Wer die
 * Schritte später ändert, erhöht `version` und die Karte erscheint einmal neu.
 *
 * Verwendung:
 *   <Onboarding
 *     schluessel="darts"
 *     version={1}
 *     titel="Drei Handgriffe, dann läuft's"
 *     schritte={[
 *       { text: 'Spieler anlegen', erledigt: spieler.length > 0 },
 *       { text: 'Match starten', erledigt: matches.length > 0 },
 *       { text: 'Rangliste ansehen', erledigt: false },
 *     ]}
 *     onSchliessen={() => {}}
 *   />
 */

import { useState, type ReactNode } from 'react';

const SPEICHER = (schluessel: string, version: number) => `onboarding.${schluessel}.v${version}`;

export function Onboarding({
  schluessel,
  version = 1,
  titel,
  text,
  schritte,
  aktion,
  onSchliessen,
}: {
  schluessel: string;
  version?: number;
  titel: string;
  text?: string;
  schritte: { text: string; erledigt?: boolean }[];
  aktion?: { label: string; onClick: () => void };
  onSchliessen?: () => void;
}) {
  const speicher = SPEICHER(schluessel, version);
  const [weg, setWeg] = useState(() => {
    try {
      return localStorage.getItem(speicher) === 'fertig';
    } catch {
      return true;
    }
  });

  // Alles erledigt? Dann nie wieder zeigen — auch ohne Klick.
  const alleErledigt = schritte.length > 0 && schritte.every((s) => s.erledigt);
  if (weg || alleErledigt) return null;

  const schliessen = () => {
    try {
      localStorage.setItem(speicher, 'fertig');
    } catch {
      /* privater Modus: dann eben jedes Mal */
    }
    setWeg(true);
    onSchliessen?.();
  };

  return (
    <section className="onboard herein" aria-label={titel}>
      <div className="onboard__kopf">
        <div>
          <p className="app-eyebrow">Erste Schritte</p>
          <h2 className="onboard__titel">{titel}</h2>
          {text && <p className="onboard__text">{text}</p>}
        </div>
        <button
          type="button"
          className="app-iconbtn onboard__zu"
          onClick={schliessen}
          aria-label="Einführung ausblenden"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>

      <ol className="onboard__liste">
        {schritte.map((s, i) => (
          <li key={s.text} className={`onboard__schritt${s.erledigt ? ' ist-fertig' : ''}`}>
            <span className="onboard__nr" aria-hidden="true">
              {s.erledigt ? '✓' : i + 1}
            </span>
            <span>{s.text}</span>
          </li>
        ))}
      </ol>

      <div className="onboard__fuss">
        {aktion && (
          <button type="button" className="btn" onClick={aktion.onClick}>
            {aktion.label}
          </button>
        )}
        <button type="button" className="btn-ghost" onClick={schliessen}>
          Verstanden
        </button>
      </div>
    </section>
  );
}

/** Nur zur Typvollständigkeit: erlaubt eigenen Inhalt anstelle der Liste. */
export type OnboardingInhalt = ReactNode;
