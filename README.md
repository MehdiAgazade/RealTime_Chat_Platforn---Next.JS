# Söhbət — Next.js + Socket.IO real vaxt çat

Next.js (App Router), TypeScript (TSX) və Socket.IO ilə hazırlanmış çat platforması.

## Xüsusiyyətlər
- Real vaxtda mesajlaşma (Socket.IO)
- Otaqlar: hazır otaqlar + istənilən adla yeni otaq yaratmaq
- Otaqdakı onlayn istifadəçilər və otaq üzrə say
- "Yazır…" göstəricisi
- Qoşulma/ayrılma bildirişləri
- Hər otaq üçün son 100 mesajın tarixçəsi (yaddaşda)
- Bağlantı kəsiləndə avtomatik yenidən qoşulma
- Mobil uyğun dizayn

## İşə salmaq
```bash
npm install
npm run dev
```
Sonra brauzerdə iki fərqli pəncərədə http://localhost:3000 aç və fərqli adlarla qoşul.

## Production
```bash
npm run build
npm start
```
Port dəyişmək üçün: `PORT=4000 npm start`

## Struktur
- `server.ts` — Next.js + Socket.IO üçün xüsusi server
- `app/` — layout, səhifə və qlobal CSS
- `components/Chat.tsx` — əsas çat interfeysi
- `components/JoinForm.tsx` — ad daxil etmə ekranı
- `lib/types.ts` — server və klient üçün ortaq tiplər
- `lib/socket.ts` — klient Socket.IO bağlantısı

## Qeyd
Mesajlar server yaddaşındadır, server yenidən başlayanda silinir. Daimi saxlama üçün
`server.ts` içindəki `push` funksiyasına verilənlər bazası (məs. SQLite/Postgres) əlavə edə bilərsən.
Vercel kimi serverless platformalar xüsusi server və WebSocket dəstəkləmir; Railway, Render, Fly.io
və ya öz VPS-indən istifadə et.

## Deploy
Build əmri: `npm install && npm run build`
Start əmri: `npm start`
Platforma `PORT` dəyişənini avtomatik verir, server onu oxuyur.
Yalnız bir instance işlət (mesajlar yaddaşdadır, çox instance olsa istifadəçilər bir-birini görməz).

## Vercel + ayrıca socket serveri
1. Socket serverini Railway/Render-də işlət: Start əmri `npm run start:socket`,
   env: `ALLOWED_ORIGINS=https://SENIN-SAYTIN.vercel.app`
2. Saytı Vercel-ə yüklə, env: `NEXT_PUBLIC_SOCKET_URL=https://SOCKET-SERVERIN-LINKI`
3. Env dəyişəndən sonra Vercel-də yenidən deploy et (NEXT_PUBLIC_* build zamanı yazılır).
Lokal sınaq: `npm run dev:socket` (port 4000) + ayrı terminalda `NEXT_PUBLIC_SOCKET_URL=http://localhost:4000 npx next dev`
