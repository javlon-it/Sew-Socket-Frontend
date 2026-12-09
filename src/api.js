const BASE_URL = import.meta.env.VITE_API_URL || '/api';

export async function request(path, { token, ...options } = {}) {
  const headers = new Headers(options.headers);
  if (options.body) headers.set('Content-Type', 'application/json');
  if (token) headers.set('Authorization', `Bearer ${token}`);
  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error("Serverga ulanib bo'lmadi. Backend ishlayotganini tekshiring.");
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.message || `So'rovda xatolik (${response.status})`);
  return data;
}
