/**
 * LeerZustand — der leere Bereich, der trotzdem führt.
 *
 * **Warum nicht einfach ein Satz:** Ein Bereich ohne Daten ist der erste, den ein neuer
 * Nutzer sieht. „Noch keine Einträge" sagt ihm nicht, was er tun soll; er sucht den Fehler
 * bei sich. Hier steht deshalb: Zeichen, eine Frage als Überschrift, ein Satz Nutzen,
 * drei nummerierte Schritte und genau eine Hauptaktion.
 *
 * **Regeln, die hier fest eingebaut sind** (damit sie in keiner App abweichen):
 *  - Überschrift ist eine Frage („Bereit für die erste Fahrt?"), kein Statusbericht.
 *  - Höchstens drei Schritte; jeder beginnt mit einem Verb.
 *  - Ein Knopf, nicht zwei gleich wichtige.
 *  - Kein Bild als Datei — `LeerIllustration` zeichnet, damit Hell/Dunkel automatisch passen.
 *
 * Verwendung:
 *   <LeerZustand
 *     motiv="auto"
 *     titel="Bereit für die erste Fahrt?"
 *     text="Trag eine Fahrt ein — den Spritpreis holt die App selbst, und die Abrechnung steht sofort."
 *     schritte={['Fahrt eintragen', 'Mitfahrer wählen', 'Kosten stehen in der Liste']}
 *     aktion={{ label: 'Fahrt eintragen', onClick: neu }}
 *   />
 */

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { LeerIllustration, type Motiv } from './LeerIllustration';

export function LeerZustand({
  motiv,
  titel,
  text,
  schritte,
  aktion,
  frei,
}: {
  motiv: Motiv;
  titel: string;
  text?: string;
  schritte?: string[];
  aktion?: { label: string; onClick: () => void; icon?: ReactNode };
  /** Ohne Rahmen/Hintergrund — für Bereiche, die schon in einer Karte stehen. */
  frei?: boolean;
}) {
  return (
    <div className={`leer${frei ? ' leer--frei' : ''}`} role="status">
      <LeerIllustration motiv={motiv} />
      <h2 className="leer__titel">{titel}</h2>
      {text && <p className="leer__text">{text}</p>}
      {schritte && schritte.length > 0 && (
        <ol className="leer__schritte">
          {schritte.slice(0, 3).map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
      )}
      {aktion && (
        <button type="button" className="btn leer__aktion" onClick={aktion.onClick}>
          {aktion.icon}
          {aktion.label}
        </button>
      )}
    </div>
  );
}

/**
 * Skelett — Ladeplatzhalter in den Proportionen des späteren Inhalts.
 *
 * Ohne das springt das Layout beim Einsetzen der Daten, und ein „Lädt…" mitten auf der
 * Seite wirkt wie ein Fehler statt wie Arbeit.
 */
export function Skelett({ art = 'zeile', anzahl = 3 }: { art?: 'zeile' | 'karte' | 'titel' | 'text'; anzahl?: number }) {
  return (
    <div aria-hidden="true">
      {Array.from({ length: anzahl }, (_, i) => (
        <div key={i} className={`skelett skelett--${art}`} />
      ))}
    </div>
  );
}

/**
 * Zahl, die beim Erscheinen hochzählt.
 *
 * Eine Kennzahl, die von 0 auf den echten Wert läuft, wird gelesen; eine, die einfach
 * dasteht, wird überflogen. Läuft genau einmal (kein Neustart bei jedem Rendern), nutzt
 * `requestAnimationFrame`, und respektiert `prefers-reduced-motion` — dann steht die Zahl
 * sofort.
 */
export function useZaehler(ziel: number, dauer = 720): number {
  const [wert, setWert] = useState(0);
  const gestartet = useRef(false);

  useEffect(() => {
    if (gestartet.current) return;
    gestartet.current = true;
    const ruhig =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (ruhig || !Number.isFinite(ziel)) {
      setWert(ziel);
      return;
    }
    const start = performance.now();
    let raf = 0;
    const schritt = (jetzt: number) => {
      const t = Math.min(1, (jetzt - start) / dauer);
      // Ease-out: schnell rein, weich auslaufen — wie ein Zeiger, der zur Ruhe kommt.
      const e = 1 - Math.pow(1 - t, 3);
      setWert(ziel * e);
      if (t < 1) raf = requestAnimationFrame(schritt);
      else setWert(ziel);
    };
    raf = requestAnimationFrame(schritt);
    return () => cancelAnimationFrame(raf);
  }, [ziel, dauer]);

  return wert;
}

/* Re-Exports, damit die Apps nur eine Datei importieren müssen. */
export { LeerIllustration };
export type { Motiv };
