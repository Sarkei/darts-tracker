import { useEffect, useState } from 'react';
import { ChevronRight, History, ListOrdered, Play, Plus, Target, Trophy, Users } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import type { MatchSummary, PlayerStats } from '../lib/types';
import { PageHead } from '../components/AppShell';
import { DetailSheet, StatButton, type DetailDef } from '../components/DetailSheet';
import { LeerZustand } from '../design/LeerZustand';
import { Onboarding } from '../design/Onboarding';

/**
 * Startseite — nach dem Vorbild von Strava/Strong: erst die Aktion, dann der
 * Stand. Vorher stand hier eine Willkommenszeile mit vier Kennzahlen und sechs
 * Navigationskarten; man musste lesen und klicken, bevor man spielen konnte.
 */

type Verlauf = { week: string; average: number; checkouts: number; attempts: number };

const SCHNELLZUGRIFF = [
  { to: '/history', icon: History, label: 'Historie' },
  { to: '/stats', icon: Target, label: 'Statistik' },
  { to: '/training', icon: Target, label: 'Training' },
  { to: '/tournament', icon: Trophy, label: 'Turnier' },
  { to: '/ranking', icon: ListOrdered, label: 'Rangliste' },
  { to: '/players', icon: Users, label: 'Spieler' },
];

function legsLabel(value: string | number): string {
  const n = Number(value);
  return `${n} ${n === 1 ? 'Leg' : 'Legs'}`;
}

function formatDate(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleDateString('de-DE', { day: '2-digit', month: 'short' });
}

function num(value: number, stellen = 1): string {
  return value.toFixed(stellen).replace('.', ',');
}

/**
 * Trendlinie als SVG. Kein Diagramm-Paket: eine Polylinie mit Fläche reicht,
 * und die App bleibt bei null zusätzlichen Abhängigkeiten.
 */
function Trend({ werte, hoehe = 64 }: { werte: number[]; hoehe?: number }) {
  if (werte.length < 2) {
    return (
      <p className="trend__leer">
        Der Verlauf entsteht ab dem zweiten Spieltag — zwei Wochen reichen.
      </p>
    );
  }
  const breite = 300;
  const max = Math.max(...werte);
  const min = Math.min(...werte);
  const spanne = max - min || 1;
  const punkte = werte.map((w, i) => {
    const x = (i / (werte.length - 1)) * breite;
    const y = hoehe - ((w - min) / spanne) * (hoehe - 8) - 4;
    return [x, y] as const;
  });
  const linie = punkte.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const flaeche = `0,${hoehe} ${linie} ${breite},${hoehe}`;
  const letzter = punkte[punkte.length - 1];

  return (
    <div className="trend">
      <svg viewBox={`0 0 ${breite} ${hoehe}`} preserveAspectRatio="none" role="img"
           aria-label={`Average-Verlauf über ${werte.length} Wochen, zuletzt ${num(werte[werte.length - 1])}`}>
        <polygon points={flaeche} className="trend__flaeche" />
        <polyline points={linie} className="trend__linie" />
        <circle cx={letzter[0]} cy={letzter[1]} r="3.5" className="trend__punkt" />
      </svg>
      <div className="trend__achse">
        <span>{num(min)}</span>
        <span>{num(max)}</span>
      </div>
    </div>
  );
}

export function HomePage({ onNavigate }: { onNavigate: (to: string) => void }) {
  const { user } = useAuth();
  const [matches, setMatches] = useState<MatchSummary[]>([]);
  const [stats, setStats] = useState<PlayerStats | null>(null);
  const [verlauf, setVerlauf] = useState<Verlauf[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [detail, setDetail] = useState<DetailDef | null>(null);

  useEffect(() => {
    void (async () => {
      try {
        const [m, s] = await Promise.all([
          api<{ matches: MatchSummary[] }>('/matches?limit=12'),
          api<{ players: (PlayerStats & { history?: Verlauf[] })[] }>('/stats'),
        ]);
        setMatches(m.matches);
        const eigener = s.players[0] ?? null;
        setStats(eigener);
        setVerlauf((eigener?.history ?? []).filter((h) => h.average > 0).slice(-10));
      } catch {
        /* still leer */
      } finally {
        setLoaded(true);
      }
    })();
  }, []);

  const matchesAnzahl = matches.length;
  const laufend = matches.filter((m) => m.status === 'active');
  const beendet = matches.filter((m) => m.status !== 'active');
  const zuletzt = beendet.slice(0, 3);
  const ersterVorname = user?.displayName?.split(' ')[0] ?? 'Spieler';
  const siegquote =
    stats && stats.matches > 0 ? Math.round((stats.matchesWon / stats.matches) * 100) : null;
  // Form der letzten fünf Matches: gewonnen (S) / verloren (N) — bezogen auf die
  // eigene Spieler-ID. Vorher stand hier nur "ein Spieler des Matches ist Sieger",
  // dadurch war jedes beendete Match ein Sieg.
  const meineId = stats?.playerId ?? null;
  const form = beendet
    .slice(0, 5)
    .map((m) => ({
      gewonnen: meineId != null && m.winner_player_id === meineId,
      id: m.id,
    }));

  const values: { value: string; label: string; detail: DetailDef }[] = [
    {
      value: stats ? String(stats.matches) : '0',
      label: 'Matches',
      detail: {
        titel: 'Matches',
        hinweis: 'Die letzten Matches, neueste zuerst.',
        hoeherBesser: true,
        laden: async () =>
          matches.map((m) => ({ label: `${formatDate(m.created_at)} · ${m.name}`, wert: 1 })),
      },
    },
    {
      value: stats ? num(stats.average) : '0,0',
      label: 'Average',
      detail: {
        titel: 'Average',
        hinweis: 'Dein 3-Dart-Average im Vergleich zur Gruppe.',
        hoeherBesser: true,
        laden: async () => {
          const res = await api<{ players: PlayerStats[] }>('/stats');
          return res.players
            .map((p) => ({ label: p.name, wert: Math.round(p.average * 10) / 10 }))
            .sort((a, b) => b.wert - a.wert);
        },
      },
    },
    {
      value: stats ? `${Math.round(stats.doubleQuote)}%` : '0%',
      label: 'Doppelquote',
      detail: {
        titel: 'Doppelquote',
        hinweis: 'Trefferquote auf Doppel im Vergleich zur Gruppe.',
        einheit: '%',
        hoeherBesser: true,
        laden: async () => {
          const res = await api<{ players: PlayerStats[] }>('/stats');
          return res.players
            .map((p) => ({ label: p.name, wert: Math.round(p.doubleQuote) }))
            .sort((a, b) => b.wert - a.wert);
        },
      },
    },
    {
      value: stats ? String(stats.count180) : '0',
      label: '180er',
      detail: {
        titel: '180er',
        hinweis: 'Höchstwert je Spieler.',
        hoeherBesser: true,
        laden: async () => {
          const res = await api<{ players: PlayerStats[] }>('/stats');
          return res.players
            .map((p) => ({ label: p.name, wert: p.count180 }))
            .sort((a, b) => b.wert - a.wert);
        },
      },
    },
  ];

  return (
    <>
      {/* 1. Kopf schlank: Begrüßung klein, Aktion groß */}
      <header className="start-kopf app-container">
        <div className="start-kopf__text">
          <p className="start-kopf__gruss">Servus, {ersterVorname}</p>
          <h1 className="start-kopf__titel">Bereit für ein Leg?</h1>
        </div>
        <button className="start-kopf__cta" onClick={() => onNavigate('/new')}>
          <Plus className="h-5 w-5" aria-hidden="true" strokeWidth={2.4} />
          Neues Match
        </button>
      </header>

      {/* 1b. Erste Schritte — einmalig, verschwindet nach Erledigung oder Klick */}
      {loaded && (
        <div className="app-container">
          <Onboarding
            schluessel="darts"
            version={1}
            titel="Drei Handgriffe, dann läuft's"
            text="Ein Match rechnet sich von selbst: Restpunkte, Doppel-Auscheck und Statistik."
            schritte={[
              { text: 'Spieler anlegen', erledigt: matchesAnzahl > 0 },
              { text: 'Match starten', erledigt: matchesAnzahl > 0 },
              { text: 'Rangliste ansehen', erledigt: matchesAnzahl > 0 },
            ]}
            aktion={{ label: 'Neues Match', onClick: () => onNavigate('/new') }}
          />
        </div>
      )}

      {/* 2. Laufendes Match zuerst — das ist die eigentliche Aktion */}
      {laufend.map((m) => (
        <section key={m.id} className="app-container">
          <button className="live-karte" onClick={() => onNavigate(`/match/${m.id}`)}>
            <span className="live-karte__kopf">
              <span className="live-punkt" aria-hidden="true" />
              Läuft · {m.start_score} · Best of {m.best_of}
            </span>
            <span className="live-karte__paarung">{m.players.map((p) => p.name).join(' vs ')}</span>
            <span className="live-karte__meta">{legsLabel(m.legs_played)} gespielt</span>
            <span className="live-karte__aktion">
              Weiterspielen <Play className="h-4 w-4" aria-hidden="true" />
            </span>
          </button>
        </section>
      ))}

      {/* 3. Stand auf einen Blick, mit Trend statt nackter Zahlen */}
      <section className="app-container start-stand">
        <div className="stat-row" style={{ ['--stats' as string]: 4 }}>
          {values.map((v) => (
            <StatButton key={v.label} value={v.value} label={v.label} onClick={() => setDetail(v.detail)} />
          ))}
        </div>

        {verlauf.length >= 2 && (
          <article className="karte">
            <div className="karte__kopf">
              <h2 className="karte__titel">Average-Verlauf</h2>
              <span className="karte__notiz">letzte {verlauf.length} Wochen</span>
            </div>
            <Trend werte={verlauf.map((v) => v.average)} />
          </article>
        )}
      </section>

      {/* 4. Form und letzte Matches */}
      <section className="app-container start-unten">
        {form.length > 0 && (
          <article className="karte">
            <div className="karte__kopf">
              <h2 className="karte__titel">Form</h2>
              <span className="karte__notiz">letzte {form.length}</span>
            </div>
            <div className="form-reihe">
              {form.map((f) => (
                <span
                  key={f.id}
                  className={`form-punkt${f.gewonnen ? ' form-punkt--sieg' : ''}`}
                  title={f.gewonnen ? 'gewonnen' : 'verloren'}
                >
                  {f.gewonnen ? 'S' : 'N'}
                </span>
              ))}
              {siegquote !== null && (
                <span className="form-quote">
                  {siegquote}% Siege aus {stats?.matches} Matches
                </span>
              )}
            </div>
          </article>
        )}

        <article className="karte">
          <div className="karte__kopf">
            <h2 className="karte__titel">Zuletzt</h2>
            <button className="karte__link" onClick={() => onNavigate('/history')}>
              alle <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          {zuletzt.length === 0 ? (
            <LeerZustand
              motiv="darts"
              frei
              titel="Das erste Leg wartet"
              text="Starte ein Match — Restpunkte, Doppel und Average rechnet die App mit."
              aktion={{ label: 'Match starten', onClick: () => onNavigate('/new') }}
            />
          ) : (
            <ul className="mini-liste">
              {zuletzt.map((m) => {
                const sieger = m.players.find((p) => p.playerId === m.winner_player_id);
                return (
                  <li key={m.id}>
                    <button className="mini-zeile" onClick={() => onNavigate(`/match/${m.id}`)}>
                      <span className="mini-zeile__wer">
                        {m.players.map((p) => p.name).join(' · ')}
                      </span>
                      <span className="mini-zeile__sieger">{sieger ? sieger.name : 'offen'}</span>
                      <span className="mini-zeile__datum">{formatDate(m.finished_at)}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </article>
      </section>

      {/* 5. Bereiche als Leiste, nicht als sechs Karten */}
      <nav className="schnellzugriff app-container" aria-label="Bereiche">
        {SCHNELLZUGRIFF.map(({ to, icon: Icon, label }) => (
          <button key={to} className="schnellzugriff__knopf" onClick={() => onNavigate(to)}>
            <Icon className="h-5 w-5" aria-hidden="true" strokeWidth={1.7} />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      {detail && <DetailSheet def={detail} onClose={() => setDetail(null)} />}
    </>
  );
}
