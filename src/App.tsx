import { Suspense, lazy, useEffect, useState } from 'react';
import {
  BarChart3,
  History,
  Home,
  LogOut,
  Plus,
  Settings,
  Target,
  Trophy,
  Users,
} from 'lucide-react';
import { AppShell } from './components/AppShell';
import { useAuth } from './lib/auth';
import { prefetchBereiche } from './lib/api';
import { AuthPage } from './pages/AuthPage';
import { HomePage } from './pages/HomePage';
import { ResetPage } from './pages/ResetPage';
import { WatchPage } from './pages/WatchPage';

/*
 * Route-Code-Splitting (Kit 2.0, 20.12.2026): Der erste Farbdarstellung laedt
 * nur Shell, Anmeldung und Startseite. Jede weitere Seite, einschliesslich der
 * schweren Vision-Bibliothek der Kamera-Seite, kommt als eigener Chunk und
 * wird beim ersten Wechsel geholt. Der Ladezustand bleibt im Marken-Stil.
 */
const NewMatchPage = lazy(() => import('./pages/NewMatchPage').then((m) => ({ default: m.NewMatchPage })));
const MatchPage = lazy(() => import('./pages/MatchPage').then((m) => ({ default: m.MatchPage })));
const CameraPage = lazy(() => import('./pages/CameraPage').then((m) => ({ default: m.CameraPage })));
const RemotePage = lazy(() => import('./pages/RemotePage').then((m) => ({ default: m.RemotePage })));
const HistoryPage = lazy(() => import('./pages/HistoryPage').then((m) => ({ default: m.HistoryPage })));
const StatsPage = lazy(() => import('./pages/StatsPage').then((m) => ({ default: m.StatsPage })));
const RankingPage = lazy(() => import('./pages/RankingPage').then((m) => ({ default: m.RankingPage })));
const PlayersPage = lazy(() => import('./pages/PlayersPage').then((m) => ({ default: m.PlayersPage })));
const SettingsPage = lazy(() => import('./pages/SettingsPage').then((m) => ({ default: m.SettingsPage })));
const TrainingPage = lazy(() => import('./pages/TrainingPage').then((m) => ({ default: m.TrainingPage })));
const TournamentPage = lazy(() => import('./pages/TournamentPage').then((m) => ({ default: m.TournamentPage })));

function currentRoute() {
  const hash = window.location.hash.replace(/^#/, '') || '/';
  return hash;
}

type ThemeName = 'light' | 'dark';

const NAV = [
  { id: '/', label: 'Start', icon: Home },
  { id: '/training', label: 'Training', icon: Target },
  { id: '/tournament', label: 'Turnier', icon: Trophy },
  { id: '/stats', label: 'Statistik', icon: BarChart3 },
  { id: '/history', label: 'Historie', kurz: 'Verlauf', icon: History },
  { id: '/ranking', label: 'Rangliste', icon: Trophy },
  { id: '/players', label: 'Spieler', icon: Users },
];

const SECTIONS: Record<string, string> = {
  '/': 'Startseite',
  '/history': 'Historie',
  '/stats': 'Statistik',
  '/training': 'Training',
  '/tournament': 'Turnier',
  '/ranking': 'Rangliste',
  '/players': 'Spieler',
  '/settings': 'Einstellungen',
  '/new': 'Neues Match',
};

/** Einheitlicher Ladezustand fuer nachgeladene Seiten, im Marken-Stil. */
function SeitenLaedt() {
  return (
    <div className="app-container app-page flex min-h-[50vh] items-center justify-center gap-2 text-[var(--muted)]">
      <Target className="h-5 w-5 animate-pulse text-[var(--accent)]" /> lade …
    </div>
  );
}

export default function App() {
  const { user, loading, logout } = useAuth();
  const [route, setRoute] = useState(currentRoute());
  /*
   * Standard ist dunkel, das passt zum Rest der Apps und ist im Dartskeller
   * angenehmer. Hell bleibt ueber den Umschalter erreichbar.
   */
  const [theme, setTheme] = useState<ThemeName>(() =>
    document.documentElement.dataset.theme === 'light' ? 'light' : 'dark',
  );

  useEffect(() => {
    const onHash = () => setRoute(currentRoute());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Bereiche einmal im Hintergrund laden, damit Tab-Wechsel ohne Wartezeit laufen.
  useEffect(() => {
    if (!user) return;
    void prefetchBereiche();
  }, [user]);

  // Theme-Umschaltung: Attribut auf <html>, Wahl in localStorage
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('darts-theme', theme);
    const bg = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', bg);
  }, [theme]);

  const navigate = (to: string) => {
    window.location.hash = to;
  };

  const zuMatch = (id: number) => {
    window.location.hash = '/match/' + id;
  };

  // Oeffentliche Wege ohne Anmeldung
  if (route.startsWith('/watch/')) {
    return <WatchPage code={route.split('/')[2] ?? ''} />;
  }
  if (route.startsWith('/reset')) {
    return <ResetPage onNavigate={(to) => { window.location.hash = to; }} />;
  }

  if (loading) {
    return (
      <div className="app">
        <div className="app-container app-page flex min-h-[60vh] items-center justify-center gap-2 text-[var(--muted)]">
          <Target className="h-5 w-5 animate-pulse text-[var(--accent)]" /> lade …
        </div>
      </div>
    );
  }

  if (!user) return <AuthPage />;

  const matchDetail = route.match(/^\/match\/(\d+)$/);
  const cameraDetail = route.match(/^\/match\/(\d+)\/camera$/);
  const remoteDetail = route.match(/^\/match\/(\d+)\/remote$/);
  const isMatch = Boolean(matchDetail);
  const inMatchArea = Boolean(matchDetail || cameraDetail || remoteDetail);

  const activeNav = inMatchArea ? '/history' : route;
  const sectionLabel = inMatchArea ? 'Match' : SECTIONS[route] ?? 'Übersicht';

  const page = (
    <Suspense fallback={<SeitenLaedt />}>
      {route === '/' && <HomePage onNavigate={navigate} />}
      {route === '/new' && <NewMatchPage onCreated={zuMatch} />}
      {isMatch && <MatchPage matchId={Number(matchDetail![1])} onNavigate={navigate} />}
      {cameraDetail && <CameraPage matchId={Number(cameraDetail[1])} onNavigate={navigate} />}
      {remoteDetail && <RemotePage matchId={Number(remoteDetail[1])} onNavigate={navigate} />}
      {route === '/history' && (
        <HistoryPage onOpen={zuMatch} onNeu={() => navigate('/new')} />
      )}
      {route === '/stats' && <StatsPage />}
      {route === '/training' && <TrainingPage />}
      {route === '/tournament' && <TournamentPage onOpenMatch={zuMatch} />}
      {route === '/ranking' && <RankingPage />}
      {route === '/players' && <PlayersPage />}
      {route === '/settings' && <SettingsPage />}
    </Suspense>
  );

  return (
    <AppShell
      name="Darts Tracker"
      subtitle={sectionLabel}
      mark={<Target className="h-[22px] w-[22px]" strokeWidth={2.2} />}
      items={NAV.map(({ id, label, kurz, icon: Icon }) => ({
        id,
        label,
        kurz,
        icon: <Icon className="h-5 w-5" />,
      }))}
      active={activeNav}
      onNavigate={navigate}
      theme={theme}
      onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
      actions={
        <>
          <button className="app-cta" onClick={() => navigate('/new')} title="Neues Match">
            <Plus className="h-4 w-4" />
            <span>Neues Match</span>
          </button>
          <button
            className="app-iconbtn app-iconbtn--wide"
            onClick={() => navigate('/settings')}
            aria-label="Einstellungen"
            title="Einstellungen"
          >
            <Settings className="h-4 w-4" />
          </button>
          <button
            className="app-iconbtn app-iconbtn--wide"
            onClick={logout}
            aria-label="Abmelden"
            title="Abmelden"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </>
      }
      mobileExtra={
        <>
          <button onClick={() => navigate('/settings')}>Einstellungen</button>
          <button onClick={() => navigate('/new')}>Neues Match</button>
          <button onClick={logout}>Abmelden</button>
        </>
      }
      footer={
        <div className="app-container flex flex-wrap items-center justify-between gap-2">
          <span>Darts Tracker · Matches, Legs und Checkouts für deine Gruppe</span>
          <span>501 · Double-Out · Statistik</span>
        </div>
      }
    >
      {route === '/' ? page : <div className="app-container app-page">{page}</div>}
    </AppShell>
  );
}
