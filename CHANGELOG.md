# Changelog

Semua perubahan penting pada Online Logbook dicatat di sini.
Format mengikuti pola `[Versi] - Tanggal`; setiap entri mencatat tambahan (Added), perbaikan (Fixed), dan catatan migrasi (Migration).

## [0.14.0] - 2026-12-21

### Changed
- **Sistem desain UI diperbarui** — token semantik serta skala spacing, radius, shadow, dan motion baru; palet 10 tema diselaraskan dan tampilan komponen disegarkan di seluruh aplikasi.
- **Ikon menggantikan emoji/karakter teks** — centang tema, tombol tutup toast, dan label mode data kini memakai ikon SVG.

## [0.13.0] - 2026-12-21

### Added
- **Rekap kegiatan** — halaman baru dengan navigasi bulan (sebelumnya/berikutnya/bulan ini) dan mode Semua waktu: jam per minggu, jam per kategori (termasuk bucket Tanpa kategori), hari tercatat vs hari kerja, serta daftar hari kerja tanpa entri.
- **Laporan PDF lengkap** — sampul (profil, periode, tanggal ekspor), ringkasan (total jam, per minggu, per kategori, hari terlewat), tabel kegiatan, lampiran foto opsional, dan blok tanda tangan mahasiswa/pembimbing. Rentang bisa semua entri, per bulan, atau per minggu magang.
- **Profil laporan** — nama, NIM, jurusan, institusi, pembimbing, dan kota tanda tangan di Settings → Laporan; tersimpan lokal per perangkat dan dipakai pada sampul PDF.
- **Template aktivitas** — simpan kegiatan + kategori sebagai template, pakai lewat chip di form, dan kelola (edit/hapus) di Settings. Tersimpan lokal per akun.
- **Draft otomatis** — entri baru menyimpan draft (teks, tanggal, minggu, jam, kategori) setelah jeda singkat; banner Pulihkan/Buang muncul saat form dibuka kembali. Foto tidak ikut disimpan.
- **Sampah (trash)** — entri, kategori, dan catatan yang dihapus disimpan 30 hari dengan tab terpisah, hitungan sisa hari, pratinjau/thumbnail, Pulihkan, Hapus permanen, dan Kosongkan sampah.

### Changed
- **Hapus entri tidak lagi langsung menghapus foto** — entri menjadi tombstone dan fotonya ditahan sampai purge 30 hari atau hapus permanen. Toast undo 10 detik tetap ada.
- **Retensi sampah seragam 30 hari** di mode lokal maupun Supabase, dihitung dari `updated_at`. Mode lokal tidak lagi memakai purge 1 menit.
- **Hapus kategori tidak langsung melepas tautan entri** — ID kategori tetap di entri selama kategori ada di sampah, sehingga restore mengembalikan chip-nya. Tautan dilepas saat hapus permanen/purge.
- **Pembersihan foto yatim** ikut melindungi foto milik entri di sampah, bukan hanya jendela undo 15 detik.
- Ekspor PDF di Settings kini memakai rentang per bulan dan opsi "Sertakan foto" (default mati); PDF dibuat asinkron dengan indikator proses.

### Migration
- Tidak ada perubahan skema Supabase. Profil laporan, template, dan draft memakai localStorage; sampah memakai kolom `deleted`/`updated_at` yang sudah ada.
- Kategori yang dihapus sebelum versi ini sudah terlepas dari entri dan tidak bisa dipulihkan otomatis.

## [0.12.0] - 2026-10-28

### Added
- **Pilihan penyimpanan foto** — saat menambah foto pilih **Lokal** (hanya perangkat ini), **Cloud**, atau **Keduanya** (cloud + cache lokal untuk offline). Pilihan terakhir dipakai sebagai default berikutnya.
- **Ubah penyimpanan foto lama** — di form edit, tiap foto punya pilihan Lokal/Cloud/Keduanya; perubahan diterapkan saat Simpan dan salinan yang tidak dipakai dibersihkan.
- **Fallback offline "Keduanya"** — bila unggahan gagal, foto tetap tersimpan lokal dan diunggah otomatis pada sync berikutnya.

### Changed
- Foto "Keduanya" dipasangkan lewat UUID yang sama, sehingga daftar/kalender hanya menampilkan satu thumbnail per foto.
- Pindah ke mode lokal menambahkan cache lokal tanpa menghapus path cloud; pindah kembali tidak perlu unggah ulang.
- Foto "Lokal" tidak pernah disinkronkan; foto mode lokal lama tetap diunggah otomatis saat pindah ke Supabase.

### Migration
- Tidak ada perubahan skema Supabase. Format path baru kompatibel dengan versi lama dan backup JSON.

## [0.11.0] - 2026-10-28

### Fixed
- **Tampilan tidak ikut sync** — hasil sync otomatis langsung memperbarui daftar entri, kategori, dan catatan.
- **Foto perangkat lain ikut terhapus** — pembersihan foto yatim menunggu umur file 1 jam.
- **Balapan inisialisasi database** — `ensureDb` memakai satu promise bersama saat pertama dibuka.
- **Push menimpa data lebih baru** — trigger `ignore_stale_updates` menolak update dengan `updated_at` lebih lama.
- **Baris terlewat saat pull lebih dari 1000** — pagination memakai `range` dengan urutan `updated_at, id`.
- **Foto cloud tidak tampil di mode lokal** — foto disalin ke Base64 saat beralih mode; placeholder bila gagal.
- **Status sync menyesatkan** — watermark dipisah dari `lastSyncAt`, jadi waktu sync yang tampil adalah waktu sebenarnya.
- **Tanggal PDF memakai UTC** — header PDF kini memakai tanggal lokal.
- **Tombstone menumpuk** — dibersihkan otomatis (30 hari untuk cloud, 1 menit untuk mode lokal).
- **Kontrol login mati** — "Ingat saya"/"Lupa password" (Supabase) dan cabang ganti password yang tidak terpakai dihapus.

### Migration
- Jalankan ulang `docs/supabase-setup.sql` untuk mengaktifkan trigger anti-clobber. File `supabase/schema.sql` lama dihapus.

## [0.10.1] - 2026-10-28

### Added
- **Remember me mode lokal** — opsional, default mati; sesi lokal tidak lagi otomatis login setelah aplikasi dibuka ulang.
- **Migrasi foto lokal saat pindah ke Supabase** — foto Base64 diunggah ke Storage bila profil lokal dan akun Supabase yang login memakai ID yang sama.

### Fixed
- **Keamanan HTML** — DOMPurify, Tiptap, dan Vite diperbarui; sanitasi tetap ketat untuk konten dari sinkronisasi.
- **Bypass login lokal** — mode lokal hanya auto-login bila "Remember me" dipilih.
- **Foto lokal rusak** — path Base64 baru `local:<base64>` dan decoder kompatibel dengan format lama.
- **Foto hilang saat undo** — penghapusan foto cloud ditunda 15 detik, lebih lama dari jendela undo 10 detik.
- **Foto hilang saat simpan gagal** — foto yang dihapus baru dibersihkan setelah entri berhasil disimpan.
- **Restore kalah dari data cloud** — data hasil restore diberi `updated_at` baru agar menang LWW dan terunggah ulang.
- **ID catatan harian bertabrakan antar akun** — ID kini `note-<user_id>-<tanggal>`.
- **Data lokal tertimpa saat pindah mode** — ID lokal dan hash password dipertahankan; ID catatan lama dimigrasikan otomatis.

### Changed
- **Dependency keamanan** — DOMPurify 3.4.17, Tiptap 3.32.0, Vite 7.3.7, Vitest 4.1.12, dan jsdom 30.1.3; `npm audit` melaporkan 0 vulnerability.

### Migration
- Jalankan ulang bagian 7 di `docs/supabase-setup.sql` untuk memigrasikan ID `daily_notes` lama. Kolom `photo_data` tidak lagi dipakai; foto lokal disimpan di `photo_paths`.

## [0.10.0] - 2026-08-20

### Added
- **Local-Only Mode (Offline)** — aplikasi bisa jalan sepenuhnya offline tanpa Supabase:
  - Autentikasi password lokal (PBKDF2-SHA256, 100k iterasi via Web Crypto)
  - Data tersimpan 100% di SQLite lokal (termasuk foto sebagai Base64)
  - Tidak butuh internet, tidak butuh project Supabase
  - Switch mode di Settings: Supabase ↔ Lokal Saja
- **Login Page Redesign** — UI modern, user-centric:
  - Toggle mode Supabase ↔ Lokal di halaman login
  - Password visibility toggle (show/hide)
  - Inline validasi email (checking/available/taken)
  - Password strength hint (min 6 karakter)
  - Animasi halus, loading spinner, focus states
  - Aksesibilitas: ARIA labels, focus states, keyboard nav
- **Settings: Manajemen Password Lokal** — ubah password lokal, status password
- **Foto Base64 di SQLite** — mode lokal simpan foto sebagai Base64 di kolom `photo_data` (migrasi lazy)

### Fixed
- Login page UX: mode switcher, password visibility, inline validasi
- Password strength hint, inline email validasi
- Aksesibilitas: ARIA labels, focus states, keyboard nav
- Icons: tambah IconMail, IconLock, IconEye, IconEyeOff, IconCloud, IconDatabase, IconArrowRight

### Migration
- Jalankan ulang `docs/supabase-setup.sql` di Supabase Dashboard → SQL Editor (tambah kolom `photo_data` di `logbook_entries`), lalu jalankan `NOTIFY pgrst, 'reload schema';`

## [0.9.0] - 2026-08-20

### Added
- **Bring-Your-Own-Supabase (BYO)** — aplikasi tidak lagi menyertakan kredensial bawaan:
  - Layar Setup pada pertama kali dijalankan (URL project + anon key)
  - Tombol "Uji Koneksi" (validasi URL, key, dan kesiapan setup SQL)
  - Ganti koneksi kapan saja: panel "Ubah Koneksi" di halaman login & tombol di Settings
- **Sinkronisasi pengaturan lintas perangkat** melalui tabel `app_settings` (tema, bahasa, periode & jam mulai) — konflik diselesaikan LWW by `updated_at`
- **Undo hapus entri** — notifikasi pulihkan dalam 10 detik setelah penghapusan (foto ikut dipulihkan)
- **Pengecekan email terdaftar** saat signup (RPC `check_email_registered`)
- **Satu file setup SQL idempotent** `docs/supabase-setup.sql` menggantikan `supabase-0.5/0.6/0.8.sql`
- README bilingual (Bahasa Indonesia / English) dengan langkah setup BYO

### Fixed
- **Login "tidak terjadi apa-apa" setelah ganti koneksi** — sesi kini di-set eksplisit setelah sign in, dan listener auth mengikuti koneksi aktif (sebelumnya listener terikat client lama, sehingga login sebenarnya berhasil tapi UI tetap di halaman login; sesi baru baru tampil setelah app dibuka ulang)
- **Uji koneksi false-negative** — query REST nyata diuji lebih dulu (PostgREST selalu mengirim header CORS); endpoint `auth/v1/health` hanya menjadi fallback diagnosis; deteksi project yang dipause (respons HTML)
- **Restore backup tidak melakukan apa-apa** — hasil `open()` dialog yang berupa array kini ditangani dengan benar
- **Error SQL "cannot alter type of a column used in a policy definition"** — policy di-drop sebelum normalisasi tipe `user_id` ke TEXT, lalu dibuat ulang

### Migration
- Jalankan ulang `docs/supabase-setup.sql` di Supabase Dashboard → SQL Editor (menambahkan RPC `check_email_registered`, normalisasi `user_id` ke TEXT untuk database lama), lalu jalankan `NOTIFY pgrst, 'reload schema';`
- Tanpa menjalankan ulang setup SQL, fungsi pengecekan email tidak tersedia (aplikasi tetap berfungsi normal)

## [0.8.0] - 2026-08-18

### Added
- **Catatan harian (daily notes)** — satu catatan per tanggal, plain text, sifat pribadi (tidak ikut export PDF):
  - Panel catatan di CalendarView pada tanggal terpilih + dot penanda di sel kalender
  - Sinkronisasi lintas device melalui tabel `daily_notes` (id deterministic `note-<tanggal>` agar tanpa duplikat, konflik diselesaikan LWW by `updated_at`)
  - Termasuk dalam backup/restore
  - i18n id/en
- `CHANGELOG.md` — riwayat perubahan semua versi

### Migration
- Jalankan `docs/supabase-0.8.sql` di Supabase Dashboard → SQL Editor (tabel `daily_notes` + index + RLS). File per versi telah digabung ke `docs/supabase-setup.sql` sejak v0.9.0.

## [0.7.3] - 2026-08-18

### Fixed
- **Sync lintas versi**: baris dengan timestamp sama dengan remote kini di-re-pull, sehingga kolom fitur baru (`jam`, `category_ids`, `photo_paths`) ikut terisi di perangkat yang baru di-update dari versi lama. Edit lokal yang lebih baru tetap dilindungi (LWW).

## [0.7.2]

### Added
- Fitur **jam**: menghitung jam bekerja sejak jam mulai (`hourStart`) per entri
- Redesain halaman Settings (5 bagian: Tampilan, Periode & jam, Kategori, Data & cadangan, Akun, Aplikasi)

## [0.7.0]

### Changed
- Perombakan editor teks kaya (toolbar)

> **Catatan:** rilis 0.7.0 ditandai UNSTABLE — ada bug toolbar editor yang masih mungkin muncul.

## [0.6.2]

### Fixed
- Perbaikan bug kategori pada entri

## [0.6.1]

### Fixed
- Perbaikan bug penghapusan kategori (kategori tidak terlepas dari entri)

## [0.6.0]

### Added
- **Foto sebagai dokumentasi** per entri (storage `entry-files`, bucket publik, RLS per pemilik)
- **Export PDF** laporan kegiatan (semua entri / per minggu)
- **Backup & restore** lokal (JSON)

### Migration
- `docs/supabase-0.6.sql`: kolom `photo_paths` + bucket storage + policy RLS

## [0.5.0]

### Added
- **Kategori** untuk entri (warna + nama)
- **Pilihan bahasa** (Bahasa Indonesia / English)
- **Window-state**: mengingat ukuran & posisi jendela

### Migration
- `docs/supabase-0.5.sql`: tabel `categories` + RLS

## [0.4.x]

### Added
- v0.4.4: ikon aplikasi baru
- v0.4.3: QOL improvements
- v0.4.2: kredit aplikasi + pagination jika entri banyak (+20) + layout daftar entri lebih kompak
- v0.4.0: **Calendar view** — memilih tanggal dan menautkan tugas ke tanggal terpilih

## [0.3.x]

### Added
- v0.3.1: perbaikan margin
- v0.3.0: perbaikan proses rilis (pesan commit sebagai body release)

## [0.2.0]

### Added
- **Updater otomatis** via GitHub Releases (tauri-plugin-updater + CI)
- Animasi untuk semua aksi UI
- Unit test untuk utilitas tanggal