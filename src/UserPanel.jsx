import { useEffect, useRef, useState } from 'react';
import { request } from './api';
import { io } from "socket.io-client"

const EMOJIS = ['😀', '😂', '😊', '😍', '🥰', '😎', '🤔', '😢', '😭', '😮', '👍', '👎', '👏', '🙏', '❤️', '🔥', '🎉', '💯', '👋', '✅'];

// Bir xabar ikki marta kelsa, ekranda bir marta ko'rsatamiz.
function addMessages(oldMessages, newMessages) {
  const messages = [...oldMessages];
  for (const message of newMessages) {
    if (!messages.some(item => item._id === message._id)) messages.push(message);
  }
  return messages.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
}

export default function UserPanel({ user, onLogout }) {
  const [search, setSearch] = useState('');
  const [users, setUsers] = useState([]);
  const [selected, setSelected] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [connected, setConnected] = useState(false);
  const [usersError, setUsersError] = useState('');
  const [chatError, setChatError] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);
  const inputRef = useRef(null);
  const socketRef = useRef(null);
  const selectedRef = useRef(null);
  selectedRef.current = selected;
  const [sending, setSending] = useState(false);

  // Ulangan user ID si orqali o'z xonasiga kiradi.
  useEffect(() => {
    const socket = io(import.meta.env.VITE_API_URL || undefined, { auth: { userId: user.userId } });
    socketRef.current = socket;
    socket.on("connect", () => setConnected(true));
    socket.on("disconnect", () => setConnected(false));
    socket.on("connect_error", () => setConnected(false));
    socket.on("message", message => {
      const otherId = selectedRef.current?._id;
      const isCurrentChat = (message.senderId === user.userId && message.receiverId === otherId) ||
        (message.senderId === otherId && message.receiverId === user.userId);
      if (isCurrentChat) setMessages(current => addMessages(current, [message]));
    });
    return () => { socket.disconnect(); socketRef.current = null; };
  }, [user.userId]);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const data = await request('/user/all', { signal: controller.signal });
        if (!Array.isArray(data)) throw new Error('Foydalanuvchilar ro‘yxati noto‘g‘ri formatda.');
        setUsers(data.filter(item => item._id !== user.userId && item.username.toLowerCase().includes(search.trim().toLowerCase())));
        setUsersError('');
      } catch (error) {
        if (!controller.signal.aborted) setUsersError(error.message);
      }
    }, 250);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [search, user.userId]);

  useEffect(() => {
    setMessages([]);
    setChatError('');
    setEmojiOpen(false);
    if (!selected) return;
    const controller = new AbortController();
    setLoading(true);
    request(`/messages/${encodeURIComponent(selected._id)}?userId=${encodeURIComponent(user.userId)}`, { signal: controller.signal })
      .then(data => {
        if (!Array.isArray(data)) throw new Error('Xabarlar ro‘yxati noto‘g‘ri formatda.');
        setMessages(current => addMessages(current, data));
      })
      .catch(error => { if (!controller.signal.aborted) setChatError(error.message); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [selected?._id, user.userId]);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  function insertEmoji(emoji) {
    const input = inputRef.current;
    const start = input?.selectionStart ?? text.length;
    const end = input?.selectionEnd ?? start;
    setText(current => current.slice(0, start) + emoji + current.slice(end));
    setEmojiOpen(false);
    requestAnimationFrame(() => {
      input?.focus();
      input?.setSelectionRange(start + emoji.length, start + emoji.length);
    });
  }

  function sendMessage(event) {
    event.preventDefault();
    const message = text.trim();
    if (!message || !selected || sending) return;
    if (!socketRef.current?.connected) {
      setChatError("Backendga ulanmagan. Backend 8000 portda ishlayotganini tekshiring.");
      return;
    }
    const receiverId = selected._id;
    setSending(true);
    setChatError('');
    socketRef.current.timeout(10000).emit("message", { senderId: user.userId, receiverId, message }, async (error, response) => {
      if (error || response?.error) {
        setChatError(response?.error || "Javob kelmadi. Xabar tarixini tekshiring.");
        setSending(false);
        return;
      }
      try {
        const history = await request(`/messages/${encodeURIComponent(receiverId)}?userId=${encodeURIComponent(user.userId)}`);
        if (!Array.isArray(history)) throw new Error('Xabarlar ro‘yxati noto‘g‘ri formatda.');
        if (selectedRef.current?._id === receiverId) {
          setMessages(current => addMessages(current, history));
        }
        setText(current => current.trim() === message ? '' : current);
      } catch (historyError) {
        setChatError(historyError.message);
      } finally {
        setSending(false);
      }
    });
  }

  return (
    <main className="app-shell">
      <aside className={`sidebar ${selected ? 'mobile-hidden' : ''}`}>
        <header className="sidebar-header"><div className="wordmark"><span className="brand-mark small">✳</span> User panel</div></header>
        <div className="sidebar-content">
          <div className="sidebar-title"><h1>Suhbatlar</h1></div>
          <label className="search"><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Foydalanuvchini qidirish" aria-label="Foydalanuvchini qidirish" /></label>
          <p className="list-heading">FOYDALANUVCHILAR</p>
          <div className="user-list">
            {usersError && <p className="error" role="alert">{usersError}</p>}
            {!usersError && users.length === 0 && <p className="list-message">Foydalanuvchi topilmadi.</p>}
            {users.map(item => (
              <button key={item._id} className={`user-row ${selected?._id === item._id ? 'active' : ''}`} onClick={() => setSelected(item)}>
                <span className="avatar">{item.username.slice(0, 2).toUpperCase()}</span>
                <span className="user-copy"><strong>{item.username}</strong><small>Shaxsiy suhbat</small></span>
              </button>
            ))}
          </div>
        </div>
        <footer className="account"><span className="user-copy"><strong>{user.username}</strong><small>Mening hisobim</small></span><button className="logout" onClick={onLogout}>Chiqish</button></footer>
      </aside>
      <section className={`chat-panel ${!selected ? 'mobile-hidden' : ''}`}>
        {selected ? <>
          <header className="chat-header">
            <button className="back-button" onClick={() => setSelected(null)} aria-label="Orqaga">←</button>
            <div className="user-copy"><strong>{selected.username}</strong><small>Shaxsiy suhbat</small></div>
            <span className={`connection ${connected ? 'online' : ''}`}><i />{connected ? 'Ulangan' : 'Ulanmoqda...'}</span>
          </header>
          <div className="messages">
            {loading && <p className="center-note">Xabarlar yuklanmoqda...</p>}
            {chatError && <p className="error" role="alert">{chatError}</p>}
            {!loading && messages.length === 0 && <p className="center-note">Hali xabarlar yo‘q. Suhbatni boshlang.</p>}
            {messages.map(item => (
              <div key={item._id} className={`message-line ${item.senderId === user.userId ? 'mine' : ''}`}>
                <div className="bubble"><p>{item.message}</p><small>{new Date(item.createdAt).toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' })}</small></div>
              </div>
            ))}
            <div ref={endRef} />
          </div>
          <form className="composer-wrap" onSubmit={sendMessage}>
            <div className="composer">
              <div className="emoji-control">
                <button type="button" className="emoji-toggle" aria-label="Emoji tanlash" aria-expanded={emojiOpen} onClick={() => setEmojiOpen(open => !open)}>☺</button>
                {emojiOpen && <div className="emoji-picker" role="group" aria-label="Emojilar">
                  {EMOJIS.map(emoji => <button type="button" key={emoji} onClick={() => insertEmoji(emoji)} aria-label={`${emoji} qo‘shish`}>{emoji}</button>)}
                </div>}
              </div>
              <input ref={inputRef} value={text} onChange={event => setText(event.target.value)} placeholder="Xabaringizni yozing..." aria-label="Xabar" />
              <button disabled={!text.trim() || sending} aria-label="Yuborish">↑</button>
            </div>
          </form>
        </> : <div className="welcome"><div className="welcome-icon">✳</div><h2>Suhbatni boshlang</h2><p>Ro‘yxatdan foydalanuvchini tanlang.</p></div>}
      </section>
    </main>
  );
}
