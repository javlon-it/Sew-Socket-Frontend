const BASE_URL = import.meta.env.VITE_API_URL || '/api';

export async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      ...options,
      headers: options.body ? { 'Content-Type': 'application/json' } : {},
    });
  } catch {
    throw new Error("Serverga ulanib bo'lmadi. Backend ishlayotganini tekshiring.");
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.message || `So'rovda xatolik (${response.status})`);
  return data;
}
