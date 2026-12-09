import { useEffect, useState } from 'react';
import { request } from './api';

export default function AdminPanel({ user, onLogout, onSessionChange }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [users, setUsers] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordMessage, setPasswordMessage] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);

  async function loadUsers() {
    try {
      const data = await request('/user/all', { token: user.token });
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
        token: user.token,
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

  async function changePassword(event) {
    event.preventDefault();
    if (changingPassword) return;
    if (newPassword !== confirmPassword) {
      setPasswordError('Yangi parollar bir xil bo‘lishi kerak.');
      return;
    }
    setPasswordError('');
    setPasswordMessage('');
    setChangingPassword(true);
    try {
      const session = await request('/user/change-password', {
        method: 'POST',
        token: user.token,
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      onSessionChange(session);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordMessage('Parol o‘zgartirildi. Yangi parol bilan keyingi safar kiring.');
    } catch (error) {
      setPasswordError(error.message);
    } finally {
      setChangingPassword(false);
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
              <input value={username} onChange={event => setUsername(event.target.value)} maxLength={50} required />
            </label>
            <label>Parol
              <input type="password" value={password} onChange={event => setPassword(event.target.value)} autoComplete="new-password" minLength={8} maxLength={128} required />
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
        <section className="admin-card">
          <h2>Admin parolini o‘zgartirish</h2>
          <form className="form" onSubmit={changePassword}>
            <label>Joriy parol
              <input type="password" value={currentPassword} onChange={event => setCurrentPassword(event.target.value)} autoComplete="current-password" required />
            </label>
            <label>Yangi parol
              <input type="password" value={newPassword} onChange={event => setNewPassword(event.target.value)} autoComplete="new-password" minLength={8} maxLength={128} required />
            </label>
            <label>Yangi parolni tasdiqlash
              <input type="password" value={confirmPassword} onChange={event => setConfirmPassword(event.target.value)} autoComplete="new-password" required />
            </label>
            {passwordError && <p className="error" role="alert">{passwordError}</p>}
            {passwordMessage && <p className="notice" role="status">{passwordMessage}</p>}
            <button className="primary" disabled={changingPassword}>{changingPassword ? 'O‘zgartirilmoqda...' : 'Parolni o‘zgartirish'}</button>
          </form>
        </section>
      </div>
    </main>
  );
}
