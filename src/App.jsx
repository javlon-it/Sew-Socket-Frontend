import { useEffect, useRef, useState } from 'react';
import { request } from './api';
import AdminPanel from './AdminPanel';
import UserPanel from './UserPanel';

const sessionKey = 'yaqin-session';

function AuthForm({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const usernameInput = useRef(null);

  function switchMode() {
    setIsRegister(current => !current);
    setPassword('');
    setConfirmation('');
    setError('');
    usernameInput.current?.focus();
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (loading) return;
    const name = username.trim();
    if (!name) {
      setError('Foydalanuvchi nomini kiriting.');
      return;
    }
    if (isRegister && password !== confirmation) {
      setError('Parollar bir xil bo‘lishi kerak.');
      return;
    }

    setError('');
    setLoading(true);
    try {
      const session = await request(isRegister ? '/register' : '/login', {
        method: 'POST',
        body: JSON.stringify({ username: name, password }),
      });
      if (!session?.userId || !session.username || !session.role || !session.token || !Number.isFinite(session.expiresAt)) {
        throw new Error('Server hisob ma’lumotlarini to‘liq qaytarmadi.');
      }
      onLogin(session);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  let submitLabel = isRegister ? 'Ro‘yxatdan o‘tish' : 'Kirish';
  if (loading) submitLabel = isRegister ? 'Hisob yaratilmoqda…' : 'Kirilmoqda…';

  return (
    <main className="login-page">
      <div className="login-card">
        <div className="brand-mark" aria-hidden="true">✳</div>
        <p className="eyebrow">YAQIN</p>
        <h1>{isRegister ? 'Hisob yaratish' : 'Hisobga kirish'}</h1>
        <p className="muted intro">
          {isRegister ? 'Yangi hisob uchun nom va parol tanlang.' : 'Foydalanuvchi nomi va parolingizni kiriting.'}
        </p>
        <form className="form" onSubmit={handleSubmit}>
          <label>Foydalanuvchi nomi
            <input ref={usernameInput} name="username" value={username} onChange={event => setUsername(event.target.value)}
              autoComplete="username" maxLength={isRegister ? 50 : undefined} readOnly={loading} required />
          </label>
          <div className="auth-field">
            <label>Parol
              <input name="password" type="password" value={password} onChange={event => setPassword(event.target.value)}
                autoComplete={isRegister ? 'new-password' : 'current-password'} readOnly={loading} required
                minLength={isRegister ? 8 : undefined} maxLength={isRegister ? 128 : undefined}
                aria-describedby={isRegister ? 'register-password-hint' : undefined} />
            </label>
            {isRegister && <span className="password-hint" id="register-password-hint">8–128 belgi</span>}
          </div>
          {isRegister && <label>Parolni tasdiqlash
            <input name="passwordConfirmation" type="password" value={confirmation}
              onChange={event => setConfirmation(event.target.value)} autoComplete="new-password" readOnly={loading} required />
          </label>}
          {error && <p className="error" role="alert">{error}</p>}
          <button className="primary" disabled={loading}>{submitLabel}</button>
        </form>
        <p className="auth-switch">
          {isRegister ? 'Hisobingiz bormi?' : 'Hisobingiz yo‘qmi?'}{' '}
          <button type="button" onClick={switchMode} disabled={loading}>
            {isRegister ? 'Kirish' : 'Ro‘yxatdan o‘tish'}
          </button>
        </p>
      </div>
    </main>
  );
}

function readSession() {
  try {
    const session = JSON.parse(sessionStorage.getItem(sessionKey));
    return session?.token && session.expiresAt > Date.now() ? session : null;
  } catch {
    return null;
  }
}

function saveSession(session) {
  try {
    if (session) sessionStorage.setItem(sessionKey, JSON.stringify(session));
    else sessionStorage.removeItem(sessionKey);
  } catch {
    // The current tab can still use the session when storage is unavailable.
  }
}

export default function App() {
  const [user, setUser] = useState(readSession);
  const expiresAt = user?.expiresAt;

  function login(session) {
    saveSession(session);
    setUser(session);
  }

  function logout() {
    saveSession(null);
    setUser(null);
  }

  useEffect(() => {
    if (!expiresAt) return;
    const timer = setTimeout(logout, expiresAt - Date.now());
    return () => clearTimeout(timer);
  }, [expiresAt]);

  if (!user) return <AuthForm onLogin={login} />;
  if (user.role === 'admin') return <AdminPanel user={user} onLogout={logout} onSessionChange={login} />;
  return <UserPanel user={user} onLogout={logout} />;
}
