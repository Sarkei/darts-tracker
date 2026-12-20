import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  LogIn,
  MailCheck,
  ShieldCheck,
  Target,
  UserPlus,
} from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { isDemoMode } from '../lib/demo';

/** Nutzenpunkte im Marken-Panel (nur Desktop). */
const NUTZEN = [
  '501, Cricket und Checkout-Training in einer App',
  'Average, 180er und Doppelquote pro Spieler',
  'Läuft auf deinem Server — ohne fremdes Konto',
];

export function AuthPage() {
  const { login, register } = useAuth();
  const isDemo = isDemoMode();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [inviteRequired, setInviteRequired] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [forgot, setForgot] = useState(false);
  const [forgotPath, setForgotPath] = useState<string | null>(null);
  const [passwortSichtbar, setPasswortSichtbar] = useState(false);

  const tabLogin = useRef<HTMLButtonElement | null>(null);
  const tabRegister = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    void api<{ inviteRequired: boolean }>('/auth/config')
      .then((c) => setInviteRequired(c.inviteRequired))
      .catch(() => undefined);
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      if (mode === 'login') await login(email.trim(), password);
      else await register(email.trim(), password, displayName.trim(), inviteCode.trim());
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unbekannter Fehler';
      setError(
        message === 'invalid-credentials'
        ? 'E-Mail oder Passwort stimmt nicht.'
        : message === 'email-taken'
        ? 'Diese E-Mail ist schon registriert.'
        : message === 'invite-required'
          ? 'Einladungscode fehlt oder ist falsch.'
          : message,
      );
    } finally {
      setBusy(false);
    }
  };

  /** Reiter wie eine echte tablist bedienen: Pfeile, Pos1, Ende. */
  const tabTasten = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (isDemo) return;
    if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    const ziel: 'login' | 'register' =
      e.key === 'Home' ? 'login' : e.key === 'End' ? 'register' : mode === 'login' ? 'register' : 'login';
    setMode(ziel);
    setError(null);
    (ziel === 'login' ? tabLogin : tabRegister).current?.focus();
  };

  const jahr = new Date().getFullYear();
  const knopfText = mode === 'login' ? 'Anmelden' : 'Konto erstellen';

  return (
    <main className="auth-seite">
      <div className="auth-rahmen">
        {/* ---------------------------------------------------- Marken-Panel */}
        <aside className="auth-marke" aria-label="Über Darts Tracker">
          <div className="auth-marke__kopf">
            <span className="auth-marke__logo" aria-hidden="true">
              <Target className="h-[26px] w-[26px]" strokeWidth={2.4} />
            </span>
            <span className="auth-marke__name">
              Darts Tracker
              <span className="auth-marke__sub">Scoreboard für deine Gruppe</span>
            </span>
          </div>

          <div className="auth-marke__haupt auth-nur-gross">
            <h2 className="auth-marke__claim">
              Jeder Wurf zählt.
              <br />
              Dein Scoreboard rechnet mit.
            </h2>
            <p className="auth-marke__text">
              Eintragen, auschecken, auswerten: Darts Tracker führt Matches, Legs und Statistiken
              deiner Runde — auf dem Handy am Oche und am Rechner danach.
            </p>
            <ul className="auth-nutzen">
              {NUTZEN.map((punkt) => (
                <li key={punkt} className="auth-nutzen__punkt">
                  <span className="auth-nutzen__haken" aria-hidden="true">
                    <Check className="h-[13px] w-[13px]" strokeWidth={3} />
                  </span>
                  {punkt}
                </li>
              ))}
            </ul>
          </div>

          <dl className="auth-zahlen auth-nur-gross" aria-label="Vorschau der Statistik">
            <div className="auth-zahl">
              <dt className="auth-zahl__wert">1.284</dt>
              <dd className="auth-zahl__label">180er</dd>
            </div>
            <div className="auth-zahl">
              <dt className="auth-zahl__wert">38 %</dt>
              <dd className="auth-zahl__label">Checkout-Quote</dd>
            </div>
            <div className="auth-zahl">
              <dt className="auth-zahl__wert">1.612</dt>
              <dd className="auth-zahl__label">Elo</dd>
            </div>
          </dl>

          <p className="auth-marke__satz auth-nur-klein">
            Score, Checkout-Quote und Elo — alles an einem Ort.
          </p>
        </aside>

        {/* ------------------------------------------------------- Formular */}
        <div className="auth-formspalte">
          <div className="auth-karte">
            <header className="auth-karte__kopf">
              <h1 className="auth-karte__titel">
                {mode === 'login' ? 'Willkommen zurück' : 'Konto anlegen'}
              </h1>
              <p className="auth-karte__text">
                {mode === 'login'
                  ? 'Melde dich an, um deine Matches und Statistiken zu sehen.'
                  : 'Ein Konto genügt für die ganze Gruppe — Einladungscode, falls nötig.'}
              </p>
            </header>

            {isDemo ? null : (
              <div
                className="auth-tabs"
                role="tablist"
                aria-label="Anmelden oder registrieren"
                onKeyDown={tabTasten}
              >
                <button
                  ref={tabLogin}
                  type="button"
                  role="tab"
                  id="auth-tab-login"
                  aria-selected={mode === 'login'}
                  aria-controls="auth-panel"
                  tabIndex={mode === 'login' ? 0 : -1}
                  className="auth-tab"
                  onClick={() => {
                    setMode('login');
                    setError(null);
                  }}
                >
                  Anmelden
                </button>
                <button
                  ref={tabRegister}
                  type="button"
                  role="tab"
                  id="auth-tab-register"
                  aria-selected={mode === 'register'}
                  aria-controls="auth-panel"
                  tabIndex={mode === 'register' ? 0 : -1}
                  className="auth-tab"
                  onClick={() => {
                    setMode('register');
                    setError(null);
                  }}
                >
                  Registrieren
                </button>
              </div>
            )}

            <div
              id="auth-panel"
              role={isDemo ? undefined : 'tabpanel'}
              aria-labelledby={
                isDemo ? undefined : mode === 'login' ? 'auth-tab-login' : 'auth-tab-register'
              }
            >
              <form onSubmit={submit} className="auth-form" noValidate={false}>
                {!isDemo && mode === 'register' && (
                  <div className="auth-feld">
                    <label className="label" htmlFor="auth-name">
                      Spielername
                    </label>
                    <input
                      id="auth-name"
                      className="auth-eingabe"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="Wie sollen wir dich nennen?"
                      autoComplete="nickname"
                      required
                    />
                  </div>
                )}

                <div className="auth-feld">
                  <label className="label" htmlFor="auth-email">
                    E-Mail
                  </label>
                  <input
                    id="auth-email"
                    className="auth-eingabe"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="du@example.com"
                    autoComplete="email"
                    autoCapitalize="none"
                    spellCheck={false}
                    required
                  />
                </div>

                <div className="auth-feld">
                  <label className="label" htmlFor="auth-passwort">
                    Passwort
                  </label>
                  <span className="auth-eingabe__rahmen">
                    <input
                      id="auth-passwort"
                      className="auth-eingabe auth-eingabe--passwort"
                      type={passwortSichtbar ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={mode === 'register' ? 'mindestens 8 Zeichen' : '••••••••'}
                      autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                      required
                    />
                    <button
                      type="button"
                      className="auth-auge"
                      aria-label={passwortSichtbar ? 'Passwort verbergen' : 'Passwort anzeigen'}
                      aria-pressed={passwortSichtbar}
                      onClick={() => setPasswortSichtbar((v) => !v)}
                    >
                      {passwortSichtbar ? (
                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  </span>
                </div>

                {mode === 'register' && inviteRequired && (
                  <div className="auth-feld">
                    <label className="label" htmlFor="auth-code">
                      Einladungscode
                    </label>
                    <input
                      id="auth-code"
                      className="auth-eingabe"
                      value={inviteCode}
                      onChange={(e) => setInviteCode(e.target.value)}
                      placeholder="Code vom Besitzer der App"
                      autoComplete="off"
                      required
                    />
                  </div>
                )}

                {error && (
                  <p className="auth-fehler" role="alert">
                    <AlertCircle className="mt-[2px] h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{error}</span>
                  </p>
                )}

                <button type="submit" className="auth-knopf" disabled={busy} aria-busy={busy}>
                  {busy ? (
                    <Loader2 className="auth-spinner h-4 w-4" aria-hidden="true" />
                  ) : mode === 'login' ? (
                    <LogIn className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <UserPlus className="h-4 w-4" aria-hidden="true" />
                  )}
                  {busy ? `${knopfText}…` : knopfText}
                </button>
              </form>
            </div>

            {mode === 'login' && !isDemo && (
              <div className="auth-neben">
                <button
                  type="button"
                  className="auth-textlink"
                  aria-expanded={forgot}
                  onClick={() => {
                    setForgot((v) => !v);
                    setForgotPath(null);
                    setError(null);
                  }}
                >
                  <KeyRound className="h-[14px] w-[14px]" aria-hidden="true" />
                  Passwort vergessen?
                </button>
              </div>
            )}

            {forgot && (
              <div className="auth-hinweis">
                <p className="auth-hinweis__text">
                  Wir schicken dir einen Link zum Zurücksetzen. Ohne Mailserver zeigt die App ihn
                  direkt an.
                </p>
                <label className="label" htmlFor="auth-forgot-email">
                  E-Mail zum Zurücksetzen
                </label>
                <input
                  id="auth-forgot-email"
                  className="auth-eingabe"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="deine E-Mail"
                  autoComplete="email"
                />
                <button
                  type="button"
                  className="auth-knopf auth-knopf--zweit"
                  disabled={!email.includes('@')}
                  onClick={async () => {
                    try {
                      const res = await api<{ ok: boolean; resetPath: string | null }>(
                        '/auth/forgot-password',
                        { body: { email: email.trim() } },
                      );
                      setForgotPath(res.resetPath ?? 'gesendet');
                    } catch {
                      setForgotPath('gesendet');
                    }
                  }}
                >
                  <MailCheck className="h-4 w-4" aria-hidden="true" /> Link anfordern
                </button>
                {forgotPath === 'gesendet' && (
                  <p className="auth-hinweis__text">
                    Falls es das Konto gibt, ist der Link unterwegs bzw. per Mail versendet.
                  </p>
                )}
                {forgotPath && forgotPath !== 'gesendet' && (
                  <a className="auth-hinweis__link" href={forgotPath}>
                    {window.location.origin}
                    {forgotPath} — jetzt Passwort setzen
                  </a>
                )}
              </div>
            )}
          </div>

          <p className="auth-fuss">
            <ShieldCheck className="h-[13px] w-[13px]" aria-hidden="true" />
            Selbst gehostet · {jahr}
          </p>
        </div>
      </div>
    </main>
  );
}
