# 🤖 Telegram Bot - Group Creators

Bot Telegram untuk manajemen Campaign Creators, Partnership, Ambassador Info, dan info Group.

---

## ⚙️ Setup Lokal (VS Code)

### 1. Install dependencies
```bash
npm install
```

### 2. Setup file `.env`
Isi file `.env` dengan data kamu:
```
BOT_TOKEN=8234259999:AAFQ0GghH3HTcUs6-hmLSfCWsOl3UQWuohg
SUPABASE_URL=https://xxxx.supabase.co
SUPABASE_SERVICE_KEY=eyJxxxxxx
OWNER_ID=123456789
```

> **OWNER_ID**: Ketik `/myid` ke bot untuk tahu ID Telegram kamu.

### 3. Setup Supabase
- Buka [supabase.com](https://supabase.com) → project kamu
- Masuk ke **SQL Editor**
- Copy isi file `supabase_schema.sql` dan jalankan

### 4. Jalankan bot
```bash
npm run dev
```

---

## 📋 Commands

| Command | Fungsi | Akses |
|---------|--------|-------|
| `/start` | Mulai bot & lihat daftar command | Semua |
| `/InfoCreators` | Lihat daftar Campaign Creators aktif | Semua |
| `/PartnerShip` | Lihat daftar Partnership aktif | Semua |
| `/AmbassadorInfo` | Lihat daftar Ambassador | Semua |
| `/AboutGroup` | Lihat info tentang group | Semua |
| `/myid` | Lihat Telegram ID kamu | Semua |
| `/addmod <user_id>` | Tambahkan Mod | Owner only |
| `/removemod <user_id>` | Hapus Mod | Owner only |
| `/listmod` | Lihat daftar Mod | Owner only |

---

## 👥 Sistem Role

| Role | Akses |
|------|-------|
| **Owner** | Full akses — tambah/hapus Mod, edit semua list, edit About Group |
| **Mod** | Bisa tambah & hapus list (Creators, Partnership, Ambassador) |
| **OG / User** | Hanya bisa lihat list & jalankan command |

---

## 🚀 Deploy ke Railway

1. Push project ke GitHub
2. Buka [railway.app](https://railway.app)
3. New Project → Deploy from GitHub → pilih repo ini
4. Tambahkan **Environment Variables** di Railway:
   - `BOT_TOKEN`
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_KEY`
   - `OWNER_ID`
5. Deploy otomatis berjalan!

---

## 📁 Struktur File

```
telegram-bot/
├── src/
│   ├── index.js              # Entry point utama
│   ├── commands/
│   │   ├── start.js          # Command /start
│   │   ├── aboutGroup.js     # Command /AboutGroup
│   │   └── modManagement.js  # Command /addmod, /removemod, /listmod
│   ├── middlewares/
│   │   └── roles.js          # Sistem role check
│   └── utils/
│       ├── session.js        # Session untuk multi-step form
│       └── listHelper.js     # Helper generic untuk list
├── config/
│   └── supabase.js           # Supabase client
├── supabase_schema.sql       # SQL schema untuk Supabase
├── .env                      # Environment variables (jangan di-commit!)
├── .gitignore
├── railway.json              # Config Railway deploy
├── Procfile
└── package.json
```
