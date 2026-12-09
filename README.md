# Yaqin — shaxsiy chat frontendi

React, Vite va Socket.IO client yordamida yozilgan o‘quv loyihasi. Ikkala repo bitta papkaga klonlansa, backend qo‘shni `../Sew-Socket-Backend` papkasida joylashadi.

## Ishga tushirish

1. Node.js 20.19+ yoki 22.12+ o‘rnating.
2. Terminalda ushbu papkaga kiring va `npm install`, keyin `npm run dev` buyrug‘ini bajaring.
3. Terminal ko‘rsatgan manzilni oching (odatda http://localhost:5173).
4. Backendni http://localhost:8000 manzilida ishga tushiring. Vite `/api` va `/socket.io` so‘rovlarini shu portga yo‘naltiradi.
5. Mavjud hisob bilan kiring yoki **Ro‘yxatdan o‘tish** tugmasi orqali yangi hisob oching. Hisob yaratilgach, chat avtomatik ochiladi. Ikki hisobni alohida brauzer yoki maxfiy oynalarda sinang.

Boshqa server uchun `vite.config.js` ichidagi ikkala proxy manzilini o‘zgartiring va Vite serverini qayta ishga tushiring.

## Backend bilan kelishuv

ID lar satr, javoblar JSON formatida. HTTP xato javobi ixtiyoriy `{ "message": "..." }` bo‘lishi mumkin.

- `POST /register` va `POST /login`: `{ "username": "ali", "password": "..." }` → `{ "userId", "username", "role", "token", "expiresAt" }`. Registratsiyada rol `user` bo‘ladi.
- `POST /user/create`: admin paneldan hisob yaratish. Muvaffaqiyat uchun HTTP `201`.
- `POST /user/change-password`: admin panelda joriy va yangi parol bilan parolni almashtirish. Muvaffaqiyatda yangi sessiya qaytadi.
- `GET /user/all`: foydalanuvchilar ro‘yxati. Qidiruv frontendda shu ro‘yxatdan qilinadi.
- `GET /messages/:receiverId`: joriy foydalanuvchining ko‘rsatilgan odam bilan yozishmalari.
- Socket.IO ulanishida `auth: { token }` yuboriladi. `message` hodisasi `{ "receiverId": "id", "message": "Salom" }` yuboradi.

Himoyalangan HTTP so‘rovlarga `src/api.js` sessiya tokenini qo‘shadi. Sessiya `sessionStorage`da saqlanadi va chiqishda yoki token muddati tugaganda tozalanadi.
