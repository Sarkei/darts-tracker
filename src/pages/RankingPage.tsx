import { useEffect, useState } from 'react';
import { Crown, TrendingUp } from 'lucide-react';
import { api } from '../lib/api';
import type { RankingEntry } from '../lib/types';
import { Avatar } from '../components/Avatar';
import { LeerZustand } from '../design/LeerZustand';

export function RankingPage() {
  const [ranking, setRanking] = useState<RankingEntry[]>([]);

  useEffect(() => {
    void (async () => {
      const data = await api<{ ranking: RankingEntry[] }>('/stats/ranking');
      setRanking(data.ranking);
    })();
  }, []);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-extrabold">Rangliste</h1>
        <p className="text-sm text-[var(--color-muted)]">Elo-Rating (Start 1000, K = 32) aus allen beendeten Matches.</p>
      </div>

      <div className="space-y-2">
        {ranking.map((entry, index) => (
          <div key={entry.playerId} className="card flex items-center gap-3 p-4">
            <span
              className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl text-sm font-extrabold ${
                index === 0 ? 'bg-[var(--color-accent)] text-[var(--on-accent)]' : 'bg-[var(--surface-2)] text-[var(--color-muted)]'
              }`}
            >
              {index === 0 ? <Crown className="h-4 w-4" /> : index + 1}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-bold">
                <Avatar value={entry.avatar} /> {entry.name}
              </p>
              <p className="text-xs text-[var(--color-muted)]">
                {entry.wins}S / {entry.losses}N · Ø {entry.average} · Doppel {entry.doubleQuote}%
              </p>
            </div>
            <span className="flex items-center gap-1 font-extrabold tabular-nums text-[var(--color-accent)]">
              <TrendingUp className="h-4 w-4" />
              {entry.elo}
            </span>
          </div>
        ))}
        {ranking.length === 0 && (
          <LeerZustand
            motiv="darts"
            titel="Die Rangliste wartet auf den ersten Sieg"
            text="Elo startet bei 1000 für jeden. Nach jedem beendeten Match verschiebt sich das Rating — Siege gegen starke Gegner zählen mehr."
            schritte={['Spieler anlegen', 'Match bis zum Ende spielen', 'Platz in der Rangliste sehen']}
          />
        )}
      </div>
    </div>
  );
}
