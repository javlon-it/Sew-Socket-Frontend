# Yaqin — shaxsiy chat frontendi

React, Vite va Socket.IO client yordamida yozilgan o‘quv loyihasi. Backend qo‘shni `../backend` papkasida joylashgan. Foydalanuvchilar ro‘yxati serverdan olinadi.

## Ishga tushirish

1. Node.js 20.19+ yoki 22.12+ o‘rnating.
2. Terminalda ushbu papkaga kiring va `npm install`, keyin `npm run dev` buyrug‘ini bajaring.
3. Terminal ko‘rsatgan manzilni oching (odatda http://localhost:5173).
4. Backendni http://localhost:8000 manzilida ishga tushiring. Vite `/api` va `/socket.io` so‘rovlarini shu portga yo‘naltiradi.
5. Backenddagi hisob bilan kiring. Admin `+` tugmasi orqali foydalanuvchi qo‘shishi mumkin. Ikki hisobni alohida brauzer yoki maxfiy oynalarda sinang.

Boshqa server uchun `vite.config.js` ichidagi ikkala proxy manzilini o‘zgartiring va Vite serverini qayta ishga tushiring.

## Backend bilan kelishuv

ID lar satr, javoblar JSON formatida. HTTP xato javobi ixtiyoriy `{ "message": "..." }` bo‘lishi mumkin.

- `POST /login`: `{ "username": "ali", "password": "..." }` → `{ "userId": "id", "username": "ali", "role": "admin" }`. Admin tugmasi `role` aynan `admin` bo‘lsa ko‘rinadi.
- `POST /user/create`: `{ "username": "...", "password": "..." }`; muvaffaqiyat uchun HTTP 201.
- `GET /user/all`: → `[{ "_id": "id", "username": "ali", "role": "user" }]`. Qidiruv frontendda shu ro‘yxatdan qilinadi.
- `GET /messages/:receiverId?userId=:userId`: → `[{ "_id": "id", "senderId": "id", "receiverId": "id", "message": "Salom", "createdAt": "2026-01-01T12:00:00Z" }]`.
- Socket.IO `message` hodisasi `{ "senderId": "id", "receiverId": "id", "message": "Salom" }` yuboradi; backend javobidan keyin frontend xabarlar tarixini yangilaydi.

`src/api.js` HTTP so‘rovlari, `src/App.jsx` kirish va panel tanlash, `src/AdminPanel.jsx` admin panel, `src/UserPanel.jsx` chat va Socket.IO, `src/style.css` esa responsive ko‘rinish uchun. Sessiya o‘quv maqsadida `sessionStorage`da saqlanadi; haqiqiy loyihada kirish xavfsizligini alohida loyihalang.
