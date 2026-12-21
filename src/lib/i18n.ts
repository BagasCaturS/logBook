export type Lang = "id" | "en";

export const LANGS: { id: Lang; name: string }[] = [
  { id: "id", name: "Bahasa Indonesia" },
  { id: "en", name: "English" },
];

export function isValidLang(v: unknown): v is Lang {
  return v === "id" || v === "en";
}

type Vars = Record<string, string | number>;

const dict: Record<string, { id: string; en: string }> = {
  // app / header
  "app.title": { id: "Online Logbook", en: "Online Logbook" },
  "app.tagline": { id: "Jurnal kegiatan magang", en: "Internship activity journal" },
  "app.loading": { id: "Memuat...", en: "Loading..." },
  "app.footer": {
    id: "Online Logbook v{version} · Dibuat oleh Sapporo",
    en: "Online Logbook v{version} · Made by Sapporo",
  },
  "sync.syncing": { id: "menyinkronkan...", en: "syncing..." },
  "sync.online": { id: "tersinkron {time}", en: "synced {time}" },
  "sync.error": { id: "sinkron gagal (offline?)", en: "sync failed (offline?)" },
  "sync.offline": { id: "offline", en: "offline" },
  "sync.now": { id: "Sinkron Sekarang", en: "Sync Now" },
  "settings.button": { id: "Pengaturan", en: "Settings" },

  // update
  "update.available": { id: "Update v{version} tersedia", en: "Update v{version} available" },
  "update.readyText": {
    id: "Update terpasang — buka ulang aplikasi untuk memakai v{version}.",
    en: "Update installed — restart the app to use v{version}.",
  },
  "update.availableText": {
    id: "Unduh dan pasang versi terbaru dari tombol di samping.",
    en: "Download and install the latest version from the button beside.",
  },
  "update.install": { id: "Pasang Sekarang", en: "Install Now" },
  "update.installed": { id: "Terpasang", en: "Installed" },

  // form
  "form.addTitle": { id: "Tambah Kegiatan", en: "Add Activity" },
  "form.editTitle": { id: "Edit Kegiatan", en: "Edit Activity" },
  "form.kegiatan": { id: "Kegiatan", en: "Activity" },
  "form.kegiatanPlaceholder": {
    id: "Contoh: Belajar Laravel, ikut standup meeting, dll.",
    en: "E.g. Learning Laravel, attending standup meeting, etc.",
  },
  "form.tanggal": { id: "Tanggal", en: "Date" },
  "form.minggu": { id: "Minggu ke-?", en: "Week #" },
  "form.auto": { id: "Auto: Minggu {minggu} · Hari ke-{hari}", en: "Auto: Week {minggu} · Day {hari}" },
  "form.beforeStart": {
    id: "Tanggal ini sebelum tanggal mulai magang — isi minggu manual.",
    en: "This date is before the internship start date — fill the week manually.",
  },
  "form.noStartDate": {
    id: "Atur tanggal mulai magang di Pengaturan untuk auto-hitung minggu.",
    en: "Set the internship start date in Settings to auto-calculate the week.",
  },
  "form.errKegiatan": { id: "Kegiatan tidak boleh kosong.", en: "Activity cannot be empty." },
  "form.errTanggal": { id: "Pilih tanggal.", en: "Pick a date." },
  "form.errMinggu": { id: "Minggu ke-? harus angka ≥ 1.", en: "Week # must be a number ≥ 1." },
  "form.errJam": {
    id: "Jam harus angka bulat ≥ 0 atau kosong.",
    en: "Hours must be a whole number ≥ 0, or empty.",
  },
  "form.jamHint": {
    id: "Terisi otomatis dari jam mulai (Pengaturan) hingga sekarang untuk entri hari ini.",
    en: "Auto-filled from the start time (Settings) until now for today's entries.",
  },
  "form.saving": { id: "Menyimpan...", en: "Saving..." },
  "form.saveChanges": { id: "Simpan Perubahan", en: "Save Changes" },
  "form.add": { id: "Tambah", en: "Add" },
  "form.cancel": { id: "Batal", en: "Cancel" },
  "form.saved": { id: "Tersimpan", en: "Saved" },
  "form.kategori": { id: "Kategori", en: "Categories" },
  "form.newCategory": { id: "+ Kategori baru", en: "+ New category" },
  "form.categoryPlaceholder": { id: "Nama kategori (mis. Belajar, Meeting)", en: "Category name (e.g. Learning, Meeting)" },
  "form.errCategory": { id: "Nama kategori tidak boleh kosong.", en: "Category name cannot be empty." },

  // rich text editor
  "editor.bold": { id: "Tebal", en: "Bold" },
  "editor.italic": { id: "Miring", en: "Italic" },
  "editor.underline": { id: "Garis bawah", en: "Underline" },
  "editor.strike": { id: "Coret", en: "Strikethrough" },
  "editor.link": { id: "Tautan", en: "Link" },
  "editor.linkText": { id: "Teks tautan", en: "Link text" },
  "editor.linkUrl": { id: "URL tautan", en: "Link URL" },
  "editor.linkApply": { id: "Terapkan", en: "Apply" },
  "editor.linkRemove": { id: "Hapus Tautan", en: "Remove Link" },
  "editor.linkInvalid": { id: "URL tidak valid.", en: "Invalid URL." },
  "editor.linkTextEmpty": {
    id: "Teks tautan tidak boleh kosong.",
    en: "Link text cannot be empty.",
  },

  // list
  "list.search": { id: "Cari kegiatan...", en: "Search activities..." },
  "list.filterMinggu": { id: "Minggu ke-?", en: "Week #" },
  "list.allCategories": { id: "Semua kategori", en: "All categories" },
  "list.noCategories": {
    id: "Belum ada kategori. Buat lewat form di atas.",
    en: "No categories yet. Create one from the form above.",
  },
  "list.empty": {
    id: "Belum ada catatan. Tambahkan kegiatan pertamamu di atas!",
    en: "No entries yet. Add your first activity above!",
  },
  "list.edit": { id: "Edit", en: "Edit" },
  "list.delete": { id: "Hapus", en: "Delete" },
  "list.mingguBadge": { id: "Minggu {minggu}", en: "Week {minggu}" },
  "list.hariBadge": { id: "Hari ke-{hari}", en: "Day {hari}" },
  "list.showing": {
    id: "Menampilkan {visible} dari {total} catatan",
    en: "Showing {visible} of {total} entries",
  },
  "list.showMore": {
    id: "Tampilkan lebih banyak (+{n})",
    en: "Show more (+{n})",
  },
  "list.showAll": { id: "Tampilkan semua ({total})", en: "Show all ({total})" },

  // calendar
  "cal.title": { id: "Kalender Kegiatan", en: "Activity Calendar" },
  "cal.today": { id: "Hari ini", en: "Today" },
  "cal.prev": { id: "Bulan sebelumnya", en: "Previous month" },
  "cal.next": { id: "Bulan berikutnya", en: "Next month" },
  "cal.emptyDay": { id: "Tidak ada kegiatan pada tanggal ini.", en: "No activities on this date." },
  "cal.addActivity": { id: "Tambah Kegiatan", en: "Add Activity" },
  "cal.meta": { id: "Minggu ke-{minggu} · Hari ke-{hari}", en: "Week {minggu} · Day {hari}" },
  "cal.dayAria": { id: "{tanggal}, {count} kegiatan", en: "{tanggal}, {count} activities" },

  // settings
  "settings.title": { id: "Pengaturan", en: "Settings" },
  "settings.theme": { id: "Tema aplikasi", en: "App theme" },
  "settings.lang": { id: "Bahasa", en: "Language" },
  "settings.startDate": {
    id: "Tanggal mulai magang (untuk auto-hitung minggu)",
    en: "Internship start date (for auto week calculation)",
  },
  "settings.startDateHint": {
    id: "Entri baru akan otomatis dihitung minggu ke-? dan hari ke-N dari tanggal ini.",
    en: "New entries will automatically get their week # and day N from this date.",
  },
  "settings.save": { id: "Simpan", en: "Save" },
  "settings.back": { id: "Kembali", en: "Back" },
  "settings.hourTitle": { id: "Jam kerja", en: "Work hours" },
  "settings.hourStart": {
    id: "Jam mulai harian (dasar hitungan jam)",
    en: "Daily start time (hours base)",
  },
  "settings.hourStartHint": {
    id: "Jam entri dihitung otomatis dari jam ini hingga sekarang, contoh: 15:23 − 11:00 = 4.",
    en: "Entry hours are counted automatically from this time until now, e.g. 15:23 − 11:00 = 4.",
  },
  "settings.hourLabel": { id: "Label jam", en: "Hours label" },
  "settings.hourLabelHint": {
    id: "Teks yang tampil sebelum angka, mis. \"hour\", \"jam\", \"poin\".",
    en: "Text shown before the number, e.g. \"hour\", \"jam\", \"points\".",
  },
  "settings.account": { id: "Akun", en: "Account" },
  "settings.syncStatus": { id: "Status sinkron", en: "Sync status" },
  "settings.lastSync": { id: "terakhir {time}", en: "last {time}" },
  "settings.logout": { id: "Logout", en: "Logout" },
  "settings.changeConnection": { id: "Ubah Koneksi", en: "Change Connection" },
  "settings.connectionNote": {
    id: "Ganti Project URL & anon key akan mengakhiri sesi saat ini. Data lokal di perangkat ini tetap tersimpan, tapi tidak ikut ke project baru.",
    en: "Changing the Project URL & anon key will end the current session. Local data on this device is kept, but will not move to the new project.",
  },
  "settings.connectionCurrent": { id: "Koneksi aktif", en: "Active connection" },
  "settings.backConnection": { id: "Kembali", en: "Back" },
  "settings.update": { id: "Pembaruan", en: "Updates" },
  "settings.version": { id: "Versi terpasang", en: "Installed version" },
  "settings.versionAvailable": { id: "Versi tersedia:", en: "Available version:" },
  "settings.newRelease": { id: "Rilis baru tersedia.", en: "A new release is available." },
  "settings.checking": { id: "Memeriksa update...", en: "Checking for updates..." },
  "settings.upToDate": { id: "Sudah versi terbaru", en: "You're up to date" },
  "settings.downloading": { id: "Mengunduh update... {pct}%", en: "Downloading update... {pct}%" },
  "settings.downloadingIndet": { id: "Mengunduh update...", en: "Downloading update..." },
  "settings.ready": {
    id: "Update terpasang — buka ulang aplikasi untuk memakai versi terbaru.",
    en: "Update installed — restart the app to use the latest version.",
  },
  "settings.updateError": { id: "Gagal memasang update: {error}", en: "Failed to install update: {error}" },
  "settings.checkUpdate": { id: "Periksa Update", en: "Check for Updates" },
  "settings.downloadInstall": { id: "Unduh & Pasang", en: "Download & Install" },
  "settings.about": { id: "Tentang", en: "About" },
  "settings.madeBy": { id: "Dibuat oleh", en: "Made by" },
  "settings.aboutLine": {
    id: "Dibuat oleh Sapporo · © 2026 — Online Logbook v{version}",
    en: "Made by Sapporo · © 2026 — Online Logbook v{version}",
  },
  "settings.categoriesTitle": { id: "Kategori", en: "Categories" },
  "settings.categoriesHint": {
    id: "Kategori dipakai di form entri (bisa lebih dari satu per entri). Menghapus kategori akan melepasnya dari semua entri.",
    en: "Categories are used in the entry form (multiple per entry allowed). Deleting a category removes it from all entries.",
  },
  "settings.noCategories": { id: "Belum ada kategori.", en: "No categories yet." },
  "settings.deleteCategoryConfirm": {
    id: "Hapus kategori ini dari semua entri?",
    en: "Remove this category from all entries?",
  },
  "settings.subtitle": {
    id: "Kelola tampilan, periode, kategori, dan data aplikasi.",
    en: "Manage appearance, period, categories, and app data.",
  },
  "settings.sectionAppearance": { id: "Tampilan", en: "Appearance" },
  "settings.sectionPeriod": { id: "Periode & jam", en: "Period & hours" },
  "settings.sectionData": { id: "Data & cadangan", en: "Data & backup" },
  "settings.sectionAccount": { id: "Akun", en: "Account" },
  "settings.categoryCount": { id: "{n} kategori", en: "{n} categories" },

  // daily notes
  "note.title": { id: "Catatan harian", en: "Daily note" },
  "note.placeholder": {
    id: "Refleksi, kendala, atau hal yang dipelajari hari ini…",
    en: "Reflection, blockers, or things learned today…",
  },
  "note.save": { id: "Simpan catatan", en: "Save note" },
  "note.saved": { id: "Tersimpan", en: "Saved" },

  // undo delete
  "undo.deleted": { id: "Entri dihapus", en: "Entry deleted" },
  "undo.action": { id: "Batalkan", en: "Undo" },

  // export PDF
  "export.title": { id: "Ekspor PDF", en: "Export PDF" },
  "export.hint": {
    id: "Simpan laporan kegiatan sebagai PDF.",
    en: "Save your activity report as a PDF.",
  },
  "export.rangeLabel": { id: "Rentang", en: "Range" },
  "export.rangeAll": { id: "Semua entri", en: "All entries" },
  "export.rangeWeekOption": { id: "Minggu ke-{minggu}", en: "Week {minggu}" },
  "export.button": { id: "Ekspor PDF", en: "Export PDF" },
  "export.exporting": { id: "Membuat PDF...", en: "Generating PDF..." },
  "export.done": { id: "PDF tersimpan.", en: "PDF saved." },
  "export.error": { id: "Gagal mengekspor PDF: {error}", en: "Failed to export PDF: {error}" },
  "export.empty": { id: "Tidak ada entri pada rentang ini.", en: "No entries in this range." },
  "pdf.title": { id: "Laporan Kegiatan Magang", en: "Internship Activity Report" },
  "pdf.rangeAll": { id: "Semua entri", en: "All entries" },
  "pdf.rangeWeek": { id: "Minggu ke-{minggu}", en: "Week {minggu}" },
  "pdf.exportedAt": { id: "Dibuat", en: "Exported" },
  "pdf.count": { id: "{n} entri", en: "{n} entries" },
  "pdf.colTanggal": { id: "Tanggal", en: "Date" },
  "pdf.colMinggu": { id: "Minggu", en: "Week" },
  "pdf.colHari": { id: "Hari ke-", en: "Day" },
  "pdf.colKegiatan": { id: "Kegiatan", en: "Activity" },
  "pdf.colKategori": { id: "Kategori", en: "Categories" },

  // backup
  "backup.title": { id: "Cadangan (Backup)", en: "Backup" },
  "backup.hint": {
    id: "Simpan seluruh data ke file JSON, atau pulihkan dari cadangan. Pemulihan menggabungkan data (versi terbaru menang).",
    en: "Save all data to a JSON file, or restore from a backup. Restoring merges data (newest version wins).",
  },
  "backup.save": { id: "Simpan Cadangan", en: "Save Backup" },
  "backup.restore": { id: "Pulihkan dari File", en: "Restore from File" },
  "backup.saved": { id: "Cadangan tersimpan.", en: "Backup saved." },
  "backup.saving": { id: "Menyimpan...", en: "Saving..." },
  "backup.restoring": { id: "Memulihkan...", en: "Restoring..." },
  "backup.restored": {
    id: "Cadangan dipulihkan: {entries} entri, {categories} kategori.",
    en: "Backup restored: {entries} entries, {categories} categories.",
  },
  "backup.error": { id: "Gagal: {error}", en: "Failed: {error}" },
  "backup.invalid": {
    id: "File bukan cadangan Online Logbook yang valid.",
    en: "File is not a valid Online Logbook backup.",
  },
  "backup.confirmTitle": { id: "Pulihkan cadangan?", en: "Restore backup?" },
  "backup.confirm": { id: "Pulihkan", en: "Restore" },
  "backup.confirmText": {
    id: "Data cadangan akan dipulihkan dan menimpa perubahan cloud yang lebih baru. Lanjutkan?",
    en: "Backup data will be restored and will overwrite newer cloud changes. Continue?",
  },

  // photos
  "photo.label": { id: "Foto (maks {n})", en: "Photos (max {n})" },
  "photo.add": { id: "Pilih Foto", en: "Choose Photos" },
  "photo.uploading": { id: "Mengunggah foto...", en: "Uploading photos..." },
  "photo.bigFile": { id: "File besar dikompres otomatis.", en: "Large files are compressed automatically." },
  "photo.maxReached": { id: "Maksimal {n} foto per entri.", en: "Maximum {n} photos per entry." },
  "photo.uploadError": { id: "Gagal mengunggah foto: {error}", en: "Failed to upload photo: {error}" },
  "photo.saveError": { id: "Gagal menyimpan foto: {error}", en: "Failed to save photo: {error}" },
  "photo.remove": { id: "Hapus", en: "Remove" },
  "photo.close": { id: "Tutup", en: "Close" },
  "photo.storage": { id: "Penyimpanan foto", en: "Photo storage" },
  "photo.local": { id: "Lokal", en: "Local" },
  "photo.cloud": { id: "Cloud", en: "Cloud" },
  "photo.both": { id: "Keduanya", en: "Both" },
  "photo.localOnlyHint": {
    id: "Hanya di perangkat ini, tidak disinkronkan.",
    en: "This device only, not synced.",
  },
  "photo.bothHint": {
    id: "Keduanya menyimpan dua salinan (lokal + cloud).",
    en: "Both keeps two copies (local + cloud).",
  },
  "photo.convert": { id: "Ubah penyimpanan", en: "Change storage" },

  // login
  "login.title": { id: "Login", en: "Login" },
  "login.signupTitle": { id: "Daftar Akun", en: "Sign Up" },
  "login.email": { id: "Email", en: "Email" },
  "login.password": { id: "Password", en: "Password" },
  "login.errEmpty": { id: "Isi email dan password dulu.", en: "Fill in email and password first." },
  "login.errInvalid": { id: "Email atau password salah.", en: "Invalid email or password." },
  "login.infoSignup": {
    id: "Akun dibuat! Cek email kamu untuk konfirmasi, lalu login.",
    en: "Account created! Check your email to confirm, then log in.",
  },
  "login.processing": { id: "Memproses...", en: "Processing..." },
  "login.signup": { id: "Daftar", en: "Sign Up" },
  "login.switchSignup": { id: "Belum punya akun? Daftar", en: "Don't have an account? Sign up" },
  "login.switchLogin": { id: "Sudah punya akun? Login", en: "Already have an account? Log in" },
  "login.credit": { id: "Dibuat oleh Sapporo", en: "Made by Sapporo" },
  "login.changeConnection": { id: "Ubah Koneksi", en: "Change Connection" },
  "login.emailTaken": {
    id: "Email sudah terdaftar — silakan ",
    en: "Email is already registered — please ",
  },
  "login.emailAvailable": { id: "Email tersedia.", en: "Email is available." },
  "login.emailChecking": { id: "Memeriksa email…", en: "Checking email…" },

  // setup
  "setup.title": { id: "Konfigurasi Supabase", en: "Supabase Configuration" },
  "setup.desc": {
    id: "Isi Project URL dan anon/public key dari project Supabase kamu (Dashboard → Project Settings → API).",
    en: "Fill in the Project URL and anon/public key from your Supabase project (Dashboard → Project Settings → API).",
  },
  "setup.projectUrl": { id: "Project URL", en: "Project URL" },
  "setup.anonKey": { id: "Anon Key", en: "Anon Key" },
  "setup.save": { id: "Simpan & Lanjutkan", en: "Save & Continue" },
  "setup.urlHint": {
    id: "Kredensial disimpan lokal di perangkat ini dan tidak disinkronkan.",
    en: "Credentials are stored locally on this device and are not synced.",
  },
  "setup.test": { id: "Uji Koneksi", en: "Test Connection" },
  "setup.testing": { id: "Menguji…", en: "Testing…" },
  "setup.testOk": { id: "Koneksi berhasil — URL dan key valid.", en: "Connection OK — URL and key are valid." },
  "setup.urlScheme": {
    id: "URL harus diawali https:// — contoh: https://xxxx.supabase.co",
    en: "URL must start with https:// — e.g. https://xxxx.supabase.co",
  },
  "setup.keyFormat": {
    id: "Format anon key tidak dikenali. Salin 'anon/public key' dari Dashboard → Project Settings → API (diawali sb_publishable_ atau eyJ).",
    en: "Unknown anon key format. Copy the 'anon/public key' from Dashboard → Project Settings → API (starts with sb_publishable_ or eyJ).",
  },
  "setup.healthFail": {
    id: "Project tidak dapat dijangkau atau tidak aktif: periksa URL (Project Settings → API), pastikan project tidak dipause, dan koneksi internet berjalan.",
    en: "Project unreachable or inactive: check the URL (Project Settings → API), make sure the project is not paused, and that you are online.",
  },
  "setup.testUnauthorized": {
    id: "Koneksi ditolak: anon key tidak valid untuk project ini. Pastikan key adalah anon/public TERKINI dari Dashboard → Project Settings → API (key bisa berubah setelah regenerasi).",
    en: "Connection rejected: the anon key is not valid for this project. Make sure it is the LATEST anon/public key from Dashboard → Project Settings → API (keys can change after regeneration).",
  },
  "setup.tableMissing": {
    id: "Project terhubung tapi belum di-setup: jalankan docs/supabase-setup.sql di Dashboard → SQL Editor, lalu jalankan: NOTIFY pgrst, 'reload schema';",
    en: "Project is reachable but not set up yet: run docs/supabase-setup.sql in Dashboard → SQL Editor, then run: NOTIFY pgrst, 'reload schema';",
  },
  "setup.testServerError": {
    id: "Server project bermasalah (kode {code}). Coba lagi nanti atau periksa status project di dashboard.",
    en: "Project server error (code {code}). Try again later or check the project status in the dashboard.",
  },
  "setup.testTimeout": {
    id: "Waktu uji habis (10 detik). Periksa koneksi internet atau coba lagi.",
    en: "Test timed out (10 seconds). Check your internet connection or try again.",
  },
  "setup.testBadResponse": {
    id: "Respons tak terduga (kode {code}). Periksa URL dan key.",
    en: "Unexpected response (code {code}). Check the URL and key.",
  },
  "setup.testUnreachable": {
    id: "Server tidak dapat dijangkau. Periksa koneksi internet dan URL.",
    en: "Server unreachable. Check your internet connection and the URL.",
  },

  // dialog
  "dialog.deleteEntry": { id: "Hapus catatan ini?", en: "Delete this entry?" },
  "dialog.delete": { id: "Hapus", en: "Delete" },
  "dialog.cancel": { id: "Batal", en: "Cancel" },

  // mode data (local / supabase)
  "settings.modeTitle": { id: "Mode Data", en: "Data Mode" },
  "settings.modeSupabase": { id: "☁️ Supabase (Sinkronisasi Cloud)", en: "☁️ Supabase (Cloud Sync)" },
  "settings.modeLocal": { id: "💾 Lokal Saja (Offline)", en: "💾 Local Only (Offline)" },
  "settings.modeHint": {
    id: "Supabase: sinkronisasi lintas perangkat, butuh internet. Lokal: hanya di perangkat ini, tidak butuh internet.",
    en: "Supabase: cross-device sync, needs internet. Local: only on this device, no internet needed."
  },
  "settings.localPassword": { id: "Password Lokal", en: "Local Password" },
  "settings.localPasswordSet": { id: "Password sudah diatur", en: "Password is set" },
  "settings.localPasswordNotSet": { id: "Belum ada password — atur di bawah", en: "No password set — set below" },
  "settings.localPasswordExists": { id: "Password lokal sudah ada", en: "Local password already exists" },
  "settings.changeLocalPassword": { id: "Ganti Password Lokal", en: "Change Local Password" },
  "settings.newLocalPassword": { id: "Password Baru", en: "New Password" },
  "settings.confirmLocalPassword": { id: "Konfirmasi Password Baru", en: "Confirm New Password" },
  "settings.passwordMismatch": { id: "Password tidak cocok", en: "Passwords do not match" },
  "settings.passwordTooShort": { id: "Password minimal 6 karakter", en: "Password must be at least 6 characters" },
  "settings.passwordChanged": { id: "Password lokal diubah", en: "Local password changed" },
  "settings.currentPassword": { id: "Password Saat Ini", en: "Current Password" },
  "settings.wrongCurrentPassword": { id: "Password saat ini salah", en: "Current password is incorrect" },

  // login local
  "login.localMode": { id: "Mode Lokal", en: "Local Mode" },
  "login.localTitle": { id: "Masuk ke Mode Lokal", en: "Enter Local Mode" },
  "login.createPassword": { id: "Buat Password Lokal", en: "Create Local Password" },
  "login.confirmPassword": { id: "Konfirmasi Password", en: "Confirm Password" },
  "login.wrongPassword": { id: "Password salah", en: "Wrong password" },
  "login.localSwitch": { id: "Beralih ke Mode Lokal", en: "Switch to Local Mode" },
  "login.supabaseSwitch": { id: "Beralih ke Supabase", en: "Switch to Supabase" },
  "login.modeToggle": { id: "Mode:", en: "Mode:" },

  // Enhanced login
  "login.rememberMe": { id: "Ingat saya", en: "Remember me" },
  "login.showPassword": { id: "Tampilkan password", en: "Show password" },
  "login.hidePassword": { id: "Sembunyikan password", en: "Hide password" },
  "login.noAccount": { id: "Belum punya akun?", en: "Don't have an account?" },
  "login.haveAccount": { id: "Sudah punya akun?", en: "Already have an account?" },
  "login.signupLink": { id: "Daftar", en: "Sign up" },
  "login.loginLink": { id: "Masuk", en: "Log in" },
  "login.welcomeBack": { id: "Selamat datang kembali", en: "Welcome back" },
  "login.welcome": { id: "Selamat datang", en: "Welcome" },
  "login.enterCredentials": { id: "Masukkan kredensial Anda untuk melanjutkan", en: "Enter your credentials to continue" },
  "login.createAccount": { id: "Buat akun baru", en: "Create new account" },
  "login.setupLocal": { id: "Atur password lokal Anda", en: "Set up your local password" },
  "login.passwordHint": { id: "Minimal 6 karakter", en: "At least 6 characters" },
  "login.secureLogin": { id: "Login aman", en: "Secure login" },
  "login.localModeDesc": { id: "Data hanya tersimpan di perangkat ini", en: "Data stored only on this device" },
  "login.cloudModeDesc": { id: "Sinkronisasi lintas perangkat via Supabase", en: "Cross-device sync via Supabase" },

  // recap
  "recap.button": { id: "Rekap", en: "Recap" },
  "recap.title": { id: "Rekap Kegiatan", en: "Activity Recap" },
  "recap.subtitle": {
    id: "Ringkasan jam, entri, dan kehadiran per bulan atau seluruh periode.",
    en: "Summary of hours, entries, and attendance by month or the whole period.",
  },
  "recap.modeMonth": { id: "Per bulan", en: "By month" },
  "recap.modeAll": { id: "Semua waktu", en: "All time" },
  "recap.prevMonth": { id: "Bulan sebelumnya", en: "Previous month" },
  "recap.nextMonth": { id: "Bulan berikutnya", en: "Next month" },
  "recap.thisMonth": { id: "Bulan ini", en: "This month" },
  "recap.periodLabel": { id: "Periode", en: "Period" },
  "recap.noRange": { id: "Belum ada rentang", en: "No range yet" },
  "recap.daysLogged": { id: "Hari tercatat / hari kerja", en: "Days logged / weekdays" },
  "recap.missedTitle": { id: "{n} hari kerja tanpa entri", en: "{n} weekdays without an entry" },
  "recap.missedNone": { id: "Semua hari kerja pada periode ini tercatat.", en: "Every weekday in this period is logged." },
  "recap.weeksTitle": { id: "Per minggu", en: "By week" },
  "recap.weeksEmpty": { id: "Belum ada entri pada periode ini.", en: "No entries in this period yet." },
  "recap.weekLabel": { id: "Minggu {minggu}", en: "Week {minggu}" },
  "recap.entriesCount": { id: "{n} entri", en: "{n} entries" },
  "recap.categoriesTitle": { id: "Per kategori", en: "By category" },
  "recap.categoriesEmpty": { id: "Belum ada jam per kategori.", en: "No hours by category yet." },
  "recap.uncategorized": { id: "Tanpa kategori", en: "Uncategorized" },
  "recap.includePhotos": { id: "Sertakan foto di PDF", en: "Include photos in the PDF" },
  "recap.includePhotosHint": {
    id: "Satu foto per grup, disusun per tanggal. Foto yang gagal dimuat dilewati.",
    en: "One photo per group, grouped by date. Photos that fail to load are skipped.",
  },
  "recap.exportDone": { id: "PDF tersimpan.", en: "PDF saved." },
  "recap.exportDonePhotos": {
    id: "PDF tersimpan · {included} foto disertakan, {skipped} dilewati.",
    en: "PDF saved · {included} photos included, {skipped} skipped.",
  },

  // export extras
  "export.rangeMonthOption": { id: "Bulan {month}", en: "Month {month}" },
  "export.includePhotos": { id: "Sertakan foto", en: "Include photos" },
  "export.donePhotos": {
    id: "PDF tersimpan · {included} foto disertakan, {skipped} dilewati.",
    en: "PDF saved · {included} photos included, {skipped} skipped.",
  },

  // pdf report
  "pdf.rangeMonth": { id: "Bulan {month}", en: "Month {month}" },
  "pdf.coverSubtitle": { id: "Laporan magang", en: "Internship report" },
  "pdf.name": { id: "Nama", en: "Name" },
  "pdf.nim": { id: "NIM", en: "Student ID" },
  "pdf.major": { id: "Jurusan", en: "Major" },
  "pdf.institution": { id: "Institusi", en: "Institution" },
  "pdf.supervisor": { id: "Pembimbing", en: "Supervisor" },
  "pdf.place": { id: "Tempat", en: "Place" },
  "pdf.period": { id: "Periode", en: "Period" },
  "pdf.exportDate": { id: "Tanggal ekspor", en: "Export date" },
  "pdf.totalEntries": { id: "Total entri", en: "Total entries" },
  "pdf.summary": { id: "Ringkasan", en: "Summary" },
  "pdf.totalHours": { id: "Total jam", en: "Total hours" },
  "pdf.daysLogged": { id: "Hari tercatat", en: "Days logged" },
  "pdf.weekTable": { id: "Rincian per minggu", en: "Weekly breakdown" },
  "pdf.colEntries": { id: "Entri", en: "Entries" },
  "pdf.categoryTable": { id: "Rincian per kategori", en: "Category breakdown" },
  "pdf.uncategorized": { id: "Tanpa kategori", en: "Uncategorized" },
  "pdf.missedTitle": { id: "Hari kerja tanpa entri", en: "Weekdays without an entry" },
  "pdf.entriesTitle": { id: "Daftar Kegiatan", en: "Activity List" },
  "pdf.photoAppendix": { id: "Lampiran Foto", en: "Photo Appendix" },
  "pdf.noPhotos": { id: "Tidak ada foto yang dapat dimuat.", en: "No photos could be loaded." },
  "pdf.supervisorSignature": { id: "Pembimbing", en: "Supervisor" },
  "pdf.studentSignature": { id: "Mahasiswa", en: "Student" },

  // report profile
  "settings.sectionReport": { id: "Laporan", en: "Report" },
  "settings.reportHint": {
    id: "Profil ini hanya tersimpan di perangkat ini dan dipakai pada sampul serta tanda tangan PDF.",
    en: "This profile is stored only on this device and is used on the PDF cover and signature.",
  },
  "settings.reportName": { id: "Nama lengkap", en: "Full name" },
  "settings.reportNim": { id: "NIM", en: "Student ID" },
  "settings.reportMajor": { id: "Jurusan / departemen", en: "Major / department" },
  "settings.reportInstitution": { id: "Institusi", en: "Institution" },
  "settings.reportSupervisor": { id: "Nama pembimbing", en: "Supervisor name" },
  "settings.reportPlace": { id: "Kota tanda tangan", en: "Signature place" },

  // templates
  "settings.templatesTitle": { id: "Template aktivitas", en: "Activity templates" },
  "settings.templatesHint": {
    id: "Template mempercepat pengisian kegiatan. Tersimpan lokal per akun di perangkat ini.",
    en: "Templates speed up filling in activities. Stored locally per account on this device.",
  },
  "settings.templatesEmpty": {
    id: "Belum ada template. Simpan dari form entri dengan tombol \"Simpan sebagai template\".",
    en: "No templates yet. Save one from the entry form with \"Save as template\".",
  },
  "settings.templateCount": { id: "{n} template", en: "{n} templates" },
  "templates.quick": { id: "Template", en: "Templates" },
  "templates.apply": { id: "Pakai template ini", en: "Apply this template" },
  "templates.saveCurrent": { id: "Simpan sebagai template", en: "Save as template" },
  "templates.saveTitle": { id: "Simpan template", en: "Save template" },
  "templates.name": { id: "Nama template", en: "Template name" },
  "templates.activity": { id: "Kegiatan", en: "Activity" },
  "templates.edit": { id: "Edit", en: "Edit" },
  "templates.delete": { id: "Hapus", en: "Delete" },
  "templates.editTitle": { id: "Edit template", en: "Edit template" },
  "templates.deleteConfirmTitle": { id: "Hapus template ini?", en: "Delete this template?" },
  "templates.errName": { id: "Nama template tidak boleh kosong.", en: "Template name cannot be empty." },
  "templates.errActivity": { id: "Kegiatan tidak boleh kosong.", en: "Activity cannot be empty." },
  "templates.errSave": { id: "Template gagal disimpan.", en: "Template could not be saved." },
  "templates.applyTitle": { id: "Ganti isi form dengan template?", en: "Replace the form with this template?" },
  "templates.applyText": {
    id: "Teks kegiatan dan kategori saat ini akan diganti.",
    en: "The current activity text and categories will be replaced.",
  },
  "templates.replace": { id: "Ganti", en: "Replace" },

  // drafts
  "draft.title": { id: "Draft tersimpan", en: "Saved draft" },
  "draft.hint": {
    id: "Ada isian yang belum disimpan di perangkat ini.",
    en: "There is unsaved input on this device.",
  },
  "draft.restore": { id: "Pulihkan", en: "Restore" },
  "draft.discard": { id: "Buang", en: "Discard" },

  // trash
  "trash.title": { id: "Sampah", en: "Trash" },
  "trash.subtitle": {
    id: "Item dihapus disimpan 30 hari sebelum dibuang permanen.",
    en: "Deleted items are kept for 30 days before permanent deletion.",
  },
  "trash.open": { id: "Buka Sampah", en: "Open Trash" },
  "trash.settingsHint": {
    id: "Pulihkan entri, kategori, dan catatan yang terhapus, atau kosongkan sampah.",
    en: "Restore deleted entries, categories, and notes, or empty the trash.",
  },
  "trash.empty": { id: "Kosongkan sampah", en: "Empty trash" },
  "trash.tabEntries": { id: "Entri", en: "Entries" },
  "trash.tabCategories": { id: "Kategori", en: "Categories" },
  "trash.tabNotes": { id: "Catatan", en: "Notes" },
  "trash.entriesEmpty": { id: "Tidak ada entri di sampah.", en: "No entries in the trash." },
  "trash.categoriesEmpty": { id: "Tidak ada kategori di sampah.", en: "No categories in the trash." },
  "trash.notesEmpty": { id: "Tidak ada catatan di sampah.", en: "No notes in the trash." },
  "trash.restore": { id: "Pulihkan", en: "Restore" },
  "trash.deleteForever": { id: "Hapus permanen", en: "Delete permanently" },
  "trash.daysLeft": { id: "Sisa {n} hari", en: "{n} days left" },
  "trash.deleteTitle": { id: "Hapus permanen?", en: "Delete permanently?" },
  "trash.emptyTitle": { id: "Kosongkan sampah?", en: "Empty the trash?" },
  "trash.deleteEntryText": {
    id: "Entri dan fotonya akan dihapus dan tidak bisa dipulihkan.",
    en: "The entry and its photos will be deleted and cannot be recovered.",
  },
  "trash.deleteCategoryText": {
    id: "Kategori akan dilepas dari semua entri lalu dihapus permanen.",
    en: "The category will be detached from all entries, then permanently deleted.",
  },
  "trash.deleteNoteText": {
    id: "Catatan harian akan dihapus dan tidak bisa dipulihkan.",
    en: "The daily note will be deleted and cannot be recovered.",
  },
  "trash.emptyConfirmText": {
    id: "Semua entri, kategori, dan catatan di sampah akan dibuang permanen.",
    en: "Every entry, category, and note in the trash will be permanently deleted.",
  },
  "trash.error": { id: "Gagal memproses sampah: {error}", en: "Trash action failed: {error}" },
};

export function t(lang: Lang, key: string, vars?: Vars): string {
  const entry = dict[key];
  const template = entry ? entry[lang] : key;
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
}
