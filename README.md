# খাতামুন নাবিঈন (Khatamun Nabiyyin) — Seerah Webzine

A refined, minimal, ad-free Bangla & Arabic Seerah literary and research webzine built with **Next.js (App Router, TypeScript)**, **Tailwind CSS v4**, **Prisma ORM**, **Auth.js v5**, and **Tiptap Rich Text Editor** (with RTL Arabic quote support).

## Core Sections

1. **মূলপাতা (Home)** (`/`) — Cover Story, Featured Articles, Latest Publications, Ongoing Series, and Category Showcase
2. **সবিশেষ** (`/category/sabishesh`) — Classical Seerah translations
3. **পুনর্পাঠ** (`/category/punarpath`) — Classic Bangla Seerah re-readings
4. **প্রবন্ধ-নিবন্ধ** (`/category/prabandha`) — Original research and analytical essays
5. **ধারাবাহিক রচনা** (`/category/dharabahik-rachana`) — Serialized original essays
6. **ধারাবাহিক তরজমা** (`/category/dharabahik-tarjama`) — Serialized book translations
7. **সিরাত-সাহিত্য** (`/category/seerah-sahitya`) — Stories, poetry, naat, and qasida
8. **সিরাত গবেষকদের জীবনকথা** (`/category/jibonkotha`) — Biographies of Seerah scholars

## Local Development

```bash
npm install
npx prisma db push
npm run db:seed
npm run dev
```

Open `http://localhost:3000`.

### Default Admin / Editor Credentials (Seeded)

- **Admin:** `admin@khatamunnabiyyin.com` / `Admin@123456`
- **Editor:** `editor@khatamunnabiyyin.com` / `Editor@123456`

Access the CMS at `/admin`.

## Production Database (PostgreSQL / Supabase / Neon)

1. Update `provider = "postgresql"` in `prisma/schema.prisma`.
2. Set `DATABASE_URL` and a secure `AUTH_SECRET` in `.env`.
3. Run `npx prisma migrate deploy` and `npm run db:seed`.
