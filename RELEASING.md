# Release Guide

Setiap push ke `master` otomatis menaikkan versi, membuat tag, membangun installer
Windows, dan mempublikasikan GitHub Release — semuanya dalam satu workflow run.
Tidak ada langkah manual selain `git push`.

---

## Alur lengkap

```
git push origin master
       │
       ▼
┌──────────────────────────────────────────────────┐
│  Workflow: Auto Tag & Release                    │
│                                                  │
│  job: tag                                        │
│  1. Baca versi dari tauri.conf.json              │
│  2. Cek apakah tag v{versi} sudah ada            │
│     ├─ Sudah ada → bump patch di                 │
│     │   · tauri.conf.json                        │
│     │   · Cargo.toml + Cargo.lock                │
│     │   · package.json                           │
│     │   lalu commit balik ke master              │
│     └─ Belum ada → pakai versi saat ini          │
│  3. Push tag v{versi_final}                      │
│                                                  │
│  job: release  (memanggil release.yml)           │
│  1. Checkout commit yang di-tag                  │
│  2. Generate changelog dari commit               │
│     sejak tag sebelumnya                         │
│  3. Install Node + pnpm + Rust                   │
│  4. tauri-action → build .msi + .exe             │
│  5. Publish GitHub Release + aset installer      │
└──────────────────────────────────────────────────┘
```

Catatan: tag yang di-push memakai `GITHUB_TOKEN` tidak memicu workflow lain.
Karena itu `auto-tag.yml` memanggil `release.yml` langsung sebagai reusable
workflow (`workflow_call`) dalam run yang sama. `release.yml` tetap bisa dipicu
oleh push tag manual atau lewat `workflow_dispatch`.

---

## Bump versi manual

Kalau ingin lompat versi lebih dari satu patch (misal minor atau major), ubah
dulu sebelum push, lalu sinkronkan `Cargo.lock`:

```bash
# Contoh: naik ke 0.3.0
# Edit src-tauri/tauri.conf.json  → "version": "0.3.0"
# Edit src-tauri/Cargo.toml       → version = "0.3.0"
# Edit package.json               → "version": "0.3.0"

cd src-tauri && cargo metadata --format-version 1 > /dev/null && cd ..

git add src-tauri/tauri.conf.json src-tauri/Cargo.toml src-tauri/Cargo.lock package.json
git commit -m "chore: bump version to 0.3.0"
git push origin master
```

`auto-tag` akan melihat tag `v0.3.0` belum ada, langsung buat tag tanpa bump
otomatis.

---

## Aturan bump otomatis

| Kondisi | Yang terjadi |
|---|---|
| Tag `v{versi}` belum ada | Tag dibuat langsung, tidak ada commit baru |
| Tag `v{versi}` sudah ada | Patch dinaikkan di 4 file, di-commit, lalu tag baru dibuat |

---

## Build ulang / isi aset release yang kosong

Kalau sebuah release sudah ada tapi belum punya installer (misalnya dibuat
manual sebelum workflow ini), jalankan ulang build untuk tag tersebut:

```bash
gh workflow run release.yml -f tag=v0.2.1
```

Atau lewat UI: **Actions → Release → Run workflow**, isi tag yang diinginkan.
Workflow memakai definisi dari `master`, tetapi meng-checkout commit tag
tersebut, lalu menempelkan installer ke release yang sudah ada.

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

Pastikan release berisi aset `Wallflow_{versi}_x64-setup.exe` dan
`Wallflow_{versi}_x64_en-US.msi`. Kalau aset kosong, jalankan ulang lewat
langkah di atas.

---

## Fitur update checker di app

App yang sudah terinstall memanggil GitHub API setiap kali user klik **Cek
update** di Settings. Kalau versi di release terbaru lebih tinggi dari versi
binary yang berjalan, notifikasi update muncul dengan link ke halaman release.

Versi yang tertanam di binary ditentukan oleh `src-tauri/tauri.conf.json` saat
build.
