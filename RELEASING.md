# Release Guide

Every push ke `master` otomatis menghasilkan build installer `.exe` dan GitHub Release baru. Tidak perlu langkah manual selain `git push`.

---

## Alur lengkap

```
git push origin master
       │
       ▼
┌─────────────────────────────────────────┐
│  Workflow: auto-tag.yml                 │
│                                         │
│  1. Baca versi dari tauri.conf.json     │
│  2. Cek apakah tag v{versi} sudah ada   │
│     ├─ Sudah ada → bump patch           │
│     │   · tauri.conf.json               │
│     │   · Cargo.toml                    │
│     │   · commit balik ke master        │
│     └─ Belum ada → pakai versi saat ini │
│  3. Push tag v{versi_final}             │
└──────────────┬──────────────────────────┘
               │ tag baru ter-push
               ▼
┌─────────────────────────────────────────┐
│  Workflow: release.yml                  │
│                                         │
│  1. Generate changelog dari commit      │
│     sejak tag sebelumnya                │
│  2. Install Node + pnpm + Rust          │
│  3. pnpm install                        │
│  4. tauri-action → build .msi + .exe    │
│  5. Publish GitHub Release              │
│     · Nama   : Wallhubs v{versi}        │
│     · Aset   : installer .exe / .msi    │
│     · Body   : daftar commit otomatis   │
└─────────────────────────────────────────┘
```

---

## Bump versi manual

Kalau ingin lompat versi lebih dari satu patch (misal minor atau major), ubah dulu sebelum push:

```bash
# Contoh: naik ke 0.3.0
# Edit src-tauri/tauri.conf.json  → "version": "0.3.0"
# Edit src-tauri/Cargo.toml       → version = "0.3.0"

git add src-tauri/tauri.conf.json src-tauri/Cargo.toml
git commit -m "chore: bump version to 0.3.0"
git push origin master
```

`auto-tag` akan melihat tag `v0.3.0` belum ada, langsung buat tag tanpa bump otomatis.

---

## Aturan bump otomatis

| Kondisi | Yang terjadi |
|---|---|
| Tag `v{versi}` belum ada | Tag dibuat langsung, tidak ada commit baru |
| Tag `v{versi}` sudah ada | Patch dinaikkan, `tauri.conf.json` + `Cargo.toml` di-commit, lalu tag baru dibuat |

---

## Melihat hasil build

Setelah push, pantau di:

```
https://github.com/xnors32/wallhubs/actions
```

Installer tersedia di:

```
https://github.com/xnors32/wallhubs/releases/latest
```

---

## Fitur update checker di app

App yang sudah terinstall memanggil GitHub API setiap kali user klik **Cek update** di Settings. Kalau versi di release terbaru lebih tinggi dari versi binary yang berjalan, notifikasi update muncul dengan link ke halaman release.

Versi yang tertanam di binary ditentukan oleh `src-tauri/tauri.conf.json` saat build.
