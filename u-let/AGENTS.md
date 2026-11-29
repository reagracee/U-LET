# AGENTS.md: struktur proyek
 
## Struktur
- Kelompokkan fitur per folder (contoh: dashboard, landing page).
- Nama folder product/<fitur>/ HARUS sama dengan modules/<fitur>/.
 
## Konteks umum (baca dulu)
- product/_general/prd.md
- product/_general/brand-guideline.md
- product/_general/tech-stack.md

## Konteks fitur: product/landing page/
- User_Story_01_-_Landing_Page.md (user story)
- User_Flow_Landing_Page.md (user flow)
- WF 1_Landing Page.md (wireframe)
- MU 1_Landing Page.html (mockup)
- Database_US-01_-_Landing_Page.md (data)
 
## Output
- Tulis kode di modules/<fitur>/, sesuai struktur product/.
- Baca semua dokumen fitur sebelum menulis kode.

## Database (schema-first)
- Satu db/schema.prisma untuk SEMUA fitur. Jangan membuat skema per fitur.
- Baca semua product/*/dt*.md.
- Atur sendiri tabel dan relasinya: normalisasi (hindari data ganda), tentukan kunci utama dan kunci asing.
- Tambahkan kolom teknis yang perlu (passwordHash, createdAt).

## Setelah skema berubah
- Jalankan: npx prisma migrate dev --name <deskripsi-singkat>
- Jangan edit migrasi yang sudah jalan.
- Laporkan tabel yang dibuat atau diubah.
 
## Batasan
- Jangan ubah tabel yang dipakai fitur lain tanpa menyebut alasannya.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
