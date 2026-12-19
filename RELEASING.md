# Release Guide

Setiap push ke `master` otomatis menaikkan versi, membuat tag, membangun installer
Windows dan Linux, dan mempublikasikan GitHub Release — semuanya dalam satu workflow run.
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
│  4. Matrix build:                                │
│     · Windows: .msi/.exe                         │
│     · Linux:   .deb/.rpm/.AppImage               │
│  5. tauri-action: sign update, merge latest.json │
│  6. Publish Release + installer + .sig + json    │
└──────────────────────────────────────────────────┘
```

Catatan: tag yang di-push memakai `GITHUB_TOKEN` tidak memicu workflow lain.
Karena itu `auto-tag.yml` memanggil `release.yml` langsung sebagai reusable
workflow (`workflow_call`) dalam run yang sama. `release.yml` tetap bisa dipicu
oleh push tag manual atau lewat `workflow_dispatch`.

Reusable workflow **tidak otomatis menerima secrets** dari pemanggilnya. Job
`release` di `auto-tag.yml` memakai `secrets: inherit`; kalau baris itu hilang,
`TAURI_SIGNING_PRIVATE_KEY` sampai di runner dalam keadaan kosong dan build
gagal di tahap signing (`Missing comment in secret key`).

Judul dan catatan rilis dibuat otomatis dari pesan commit sejak tag sebelumnya
(`feat` → Features, `fix` → Fixes, sisanya → Maintenance/Other). Langkah terakhir
workflow juga me-refresh release yang sudah ada, jadi tidak perlu mengedit
release secara manual di GitHub. Kalau build diulang untuk tag lama, judul dan
catatan ikut diperbarui.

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

Pastikan release berisi aset Windows (`Wallflow_{versi}_x64-setup.exe`,
`Wallflow_{versi}_x64_en-US.msi`) dan Linux (`Wallflow_{versi}_amd64.deb`,
`Wallflow-{versi}-1.x86_64.rpm`, `Wallflow_{versi}_amd64.AppImage`). Kalau aset
kosong, jalankan ulang lewat langkah di atas.

---

## Update otomatis di app

Sejak v0.2.4, tombol **Cek update** di Settings memakai `tauri-plugin-updater`.
Kalau ada versi baru, muncul tombol **Update sekarang** yang mengunduh paket
update bertanda tangan, memasangnya, lalu me-restart app. User tidak perlu
mengunduh installer atau menjalankan wizard install ulang.

Alurnya:

1. App memanggil endpoint updater:
   `https://github.com/xnors32/wallhubs/releases/latest/download/latest.json`
2. File `latest.json` (dibuat otomatis oleh `tauri-action`) berisi versi terbaru
   beserta URL dan signature paket update.
3. App memverifikasi signature dengan public key di `tauri.conf.json`, mengunduh
   paket, memasangnya, lalu restart.

Karena endpoint diakses tanpa login, **repo dan release harus tetap public**.
Kalau repo di-private-kan lagi, update otomatis akan berhenti bekerja.

Instalasi yang lebih lama dari v0.2.4 belum punya plugin ini, jadi user perlu
install v0.2.4 secara manual satu kali. Setelah itu semua pembaruan berikutnya
cukup lewat tombol **Update sekarang**.

### Signing key

Update hanya bisa dipasang kalau signature-nya cocok dengan public key di
`src-tauri/tauri.conf.json` → `plugins.updater.pubkey`.

- Private key disimpan sebagai secret GitHub:
  `TAURI_SIGNING_PRIVATE_KEY` dan `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`.
- Salinan lokal ada di `%USERPROFILE%\.tauri\wallflow.key` (jangan di-commit).
- Kalau private key atau password hilang, update untuk instalasi lama tidak bisa
  ditandatangani lagi — user harus install manual sekali.

Build lokal yang menghasilkan updater artifact juga butuh env var tersebut:

```powershell
$env:TAURI_SIGNING_PRIVATE_KEY = Get-Content -Raw "$env:USERPROFILE\.tauri\wallflow.key"
$env:TAURI_SIGNING_PRIVATE_KEY_PASSWORD = Get-Content -Raw "$env:USERPROFILE\.tauri\wallflow.key.password"
pnpm tauri build
```

### Aset yang harus ada di release

- `Wallflow_{versi}_x64-setup.exe` — installer NSIS (entri `windows-x86_64-nsis`)
- `Wallflow_{versi}_x64-setup.exe.sig` — signature NSIS
- `Wallflow_{versi}_x64_en-US.msi` — installer MSI (entri `windows-x86_64-msi`)
- `Wallflow_{versi}_x64_en-US.msi.sig` — signature MSI
- `Wallflow_{versi}_amd64.AppImage` — AppImage Linux (entri `linux-x86_64`)
- `Wallflow_{versi}_amd64.AppImage.sig` — signature AppImage
- `Wallflow_{versi}_amd64.deb` — paket Debian/Ubuntu
- `Wallflow-{versi}-1.x86_64.rpm` — paket Fedora/RHEL
- `latest.json` — manifest updater (gabungan entri Windows dan Linux)

Job Windows dan Linux berjalan paralel lewat matrix. `tauri-action` v1
menggabungkan entri `platforms` di `latest.json` antar-job, jadi jangan hapus
`uploadUpdaterJson: true` tanpa mengganti mekanisme manifest-nya.

Kalau `latest.json` atau file `.sig` tidak ada, tombol update akan gagal dengan
error signature/manifest. Cek aset release sebelum mengumumkan versi baru.

Versi yang tertanam di binary ditentukan oleh `src-tauri/tauri.conf.json` saat
build.

