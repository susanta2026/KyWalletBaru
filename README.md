# KyWallet — Aplikasi Pencatat Keuangan Android (100% Offline, Gratis & Bebas Iklan)

**KyWallet** adalah aplikasi pencatat keuangan pribadi lengkap dengan 8 tema beraset unik (ikon, warna, wallpaper, transisi, dan animasi masing-masing), anggaran bulanan fleksibel, tabungan impian, pindah dana antar sumber (Cash, E-Wallet, Bank, dll), saldo boleh minus, dan laporan bulanan.

## Cara Mengubah Proyek Ini Menjadi `.apk` Melalui GitHub

1. **Ekstrak** file `kywallet-apk.zip` di komputer/HP Anda.
2. Buat repository baru di **GitHub** (misalnya `kywallet`).
3. **Upload seluruh isi folder** (pastikan folder `.github/`, `app/`, `gradle/`, `build.gradle.kts`, dan `settings.gradle.kts` ikut ter-upload ke root repository).
4. Buka tab **Actions** di repository GitHub Anda.
5. Workflow **Build KyWallet APK** akan berjalan otomatis setiap kali ada `push` ke branch `main`/`master` (atau klik **Run workflow** secara manual).
6. Setelah selesai, klik nama run tersebut, gulir ke bagian **Artifacts**, lalu unduh **KyWallet-APK** untuk mendapatkan file `app-debug.apk`.
7. Install `app-debug.apk` di HP Android Anda.

## Cara Update Aplikasi di Masa Depan

- Ubah kode di `app/src/main/assets/www/` lalu naikkan `versionCode` dan `versionName` di `app/build.gradle.kts`.
- Push ke GitHub dan unduh APK terbaru dari tab **Actions**.
- Selama `applicationId` (`com.dompetku.keuangan`) tetap sama, data tersimpan tetap aman. Disarankan juga rutin klik **Backup JSON** di menu **Tema & Atur**.
