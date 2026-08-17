# Campus Event Web Game Demo (HSSV)

Demo web game event cho học sinh - sinh viên: check-in 9 booth bằng QR, countdown Đấu trường lớn, upload ảnh hội trường và đổi quà.

**EN:** Campus event web game demo: 9-booth QR check-in, arena countdown, hall photo, gift coupon.

## Tech

- Next.js (App Router) + TypeScript + Tailwind CSS v4
- Firebase Firestore + Storage (client SDK)
- `qrcode.react` (player QR) + `html5-qrcode` (staff camera)

## Run locally / Chạy local

```bash
npm install
cp .env.example .env.local
# Demo local (không cần Firebase cloud): giữ NEXT_PUBLIC_USE_EMULATORS=true

# Terminal 1
npm run emulators

# Terminal 2
npm run dev
```

Mở http://localhost:3000

- `/player` — đăng ký HSSV, bản đồ 9 booth, QR cá nhân, countdown, ảnh, coupon
- `/staff` — chọn booth, quét QR, lịch sử quét
- `/admin` — dashboard realtime, cấu hình countdown, duyệt ảnh, xuất CSV

## Firebase setup

Local demo dùng Firebase Emulator (`NEXT_PUBLIC_USE_EMULATORS=true` trong `.env.local`). App tự seed 9 booth + `event_config/main` lần đầu mở.

Để dùng Firebase cloud (sau khi login):

1. `npx -y firebase-tools@latest login`
2. Tạo project, Web App, Firestore (`asia-southeast1`) và Storage
3. Copy web config vào `.env.local` và set `NEXT_PUBLIC_USE_EMULATORS=false`
4. Deploy rules:

```bash
npx -y firebase-tools@latest deploy --only firestore:rules,storage
```

## Design tokens

- Main: `#D49F86` `#E8CDC4`
- Primary: `#F4D06F` `#FBF2DB`
- Secondary: `#F76C4D` `#E0556C`
- Accent/CTA: `#705191` `#4B6A9F`

## Security (demo only)

I've set up prototype Security Rules to keep the data in Firestore safe. They validate types, field allowlists, MSSV format, booth range 1-9, and deny deletes. This demo is **unauthenticated by design** (Staff/Admin open via URL). Review and harden before any public event. Not production-ready.
