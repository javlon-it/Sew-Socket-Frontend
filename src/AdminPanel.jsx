import { useEffect, useState } from 'react';
import { request } from './api';

export default function AdminPanel({ user, onLogout }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [users, setUsers] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function loadUsers() {
    try {
      const data = await request('/user/all');
      setUsers(data);
    } catch (error) { setError(error.message); }
  }

  useEffect(() => { loadUsers(); }, []);

  async function createUser(event) {
    event.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    try {
      await request('/user/create', {
        method: 'POST',
        body: JSON.stringify({ username: username.trim(), password }),
      });
      setUsername('');
      setPassword('');
      setMessage('Foydalanuvchi yaratildi.');
      await loadUsers();
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="admin-page">
      <header className="admin-header">
        <div><p className="eyebrow">YAQIN</p><h1>Admin panel</h1></div>
        <div><span>{user.username}</span> <button className="logout" onClick={onLogout}>Chiqish</button></div>
      </header>
      <div className="admin-content">
        <section className="admin-card">
          <h2>Foydalanuvchi yaratish</h2>
          <p className="muted">Yangi foydalanuvchi uchun login va parol kiriting.</p>
          <form className="form" onSubmit={createUser}>
            <label>Foydalanuvchi nomi
              <input value={username} onChange={event => setUsername(event.target.value)} required />
            </label>
            <label>Parol
              <input type="password" value={password} onChange={event => setPassword(event.target.value)} autoComplete="new-password" required />
            </label>
            {message && <p className="notice" role="status">{message}</p>}
            {error && <p className="error" role="alert">{error}</p>}
            <button className="primary" disabled={loading}>{loading ? 'Yaratilmoqda...' : 'Foydalanuvchi yaratish'}</button>
          </form>
        </section>
        <section className="admin-card">
          <h2>Foydalanuvchilar</h2>
          <p className="muted">Jami: {users.length} ta</p>
          {users.length === 0 ? <p className="muted">Ro‘yxat bo‘sh.</p> : (
            <ul className="admin-users">{users.map(item => <li key={item._id}>{item.username}</li>)}</ul>
          )}
        </section>
      </div>
    </main>
  );
}
