import { useState } from 'react';
import { request } from './api';
import AdminPanel from './AdminPanel';
import UserPanel from './UserPanel';

function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin(event) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await request('/login', {
        method: 'POST',
        body: JSON.stringify({ username: username.trim(), password }),
      });
      if (!user?.userId || !user?.username || !user?.role) {
        throw new Error('Server kirish uchun to‘liq ma’lumot qaytarmadi.');
      }
      onLogin({ userId: user.userId, username: user.username, role: user.role });
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page">
      <div className="login-card">
        <div className="brand-mark">✳</div>
        <p className="eyebrow">SHAXSIY SUHBATLAR UCHUN</p>
        <h1>Hisobga kirish</h1>
        <p className="muted intro">Foydalanuvchi nomi va parolingizni kiriting.</p>
        <form className="form" onSubmit={handleLogin}>
          <label>Foydalanuvchi nomi
            <input value={username} onChange={event => setUsername(event.target.value)} autoComplete="username" required />
          </label>
          <label>Parol
            <input type="password" value={password} onChange={event => setPassword(event.target.value)} autoComplete="current-password" required />
          </label>
          {error && <p className="error" role="alert">{error}</p>}
          <button className="primary" disabled={loading}>{loading ? 'Kirilmoqda...' : 'Kirish'}</button>
        </form>
        <div style={{ marginTop: '24px' }}>
          <p className="muted">Sinov uchun panelni ochish:</p>
          <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
            <button type="button" onClick={() => onLogin({ userId: 'demo-admin', username: 'Demo admin', role: 'admin' })}>Demo admin</button>
            <button type="button" onClick={() => onLogin({ userId: 'demo-user', username: 'Demo user', role: 'user' })}>Demo user</button>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function App() {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem('yaqin-session'));
    } catch {
      return null;
    }
  });

  function login(userData) {
    sessionStorage.setItem('yaqin-session', JSON.stringify(userData));
    setUser(userData);
  }

  function logout() {
    sessionStorage.removeItem('yaqin-session');
    setUser(null);
  }

  if (!user) return <Login onLogin={login} />;
  if (user.role === 'admin') return <AdminPanel user={user} onLogout={logout} />;
  return <UserPanel user={user} onLogout={logout} />;
}
