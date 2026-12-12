# Panduan Launching Website Kost Putri Khadijah ke GitHub & Vercel

Panduan lengkap langkah demi langkah untuk mengunggah (deploy) website **Kost Putri Khadijah** ke **GitHub** dan merilisnya secara gratis di internet menggunakan **Vercel**.

---

## 📋 Prasyarat
Sebelum memulai, pastikan Anda telah menyiapkan:
1. Akun **GitHub** (gratis di [github.com](https://github.com)).
2. Akun **Vercel** (gratis di [vercel.com](https://vercel.com), Anda bisa login langsung menggunakan akun GitHub Anda).
3. Folder kode proyek website ini di komputer lokal Anda (atau Anda dapat mendownload file proyek dari panel *Kode & File* di WebCraft).

---

## 🚀 Langkah 1: Unggah Kode ke GitHub

1. **Buat Repository Baru di GitHub**:
   - Login ke [GitHub](https://github.com).
   - Di pojok kanan atas, klik ikon **`+`** lalu pilih **New repository**.
   - Beri nama repository, contoh: `kost-putri-khadijah`.
   - Pilih opsi **Public** (atau Private sesuai preferensi Anda).
   - **Jangan** centang *"Add a README file"* (karena kita sudah punya file di proyek).
   - Klik **Create repository**.

2. **Unggah File Proyek**:
   - Anda bisa menggunakan Git CLI di terminal komputer Anda dengan perintah:
     ```bash
     git init
     git add .
     git commit -m "Initial commit - Kost Putri Khadijah"
     git branch -M main
     git remote add origin https://github.com/USERNAME_ANDA/kost-putri-khadijah.git
     git push -u origin main
     ```
   - *Atau cara paling mudah*: Klik tautan **"upload an existing file"** di halaman repository GitHub Anda, lalu seret dan lepas (*drag & drop*) seluruh file dari folder proyek Anda (termasuk `index.html`, `admin.html`, `styles.css`, `app.js`, `db-client.js`, dll.) ke halaman tersebut, lalu klik **Commit changes**.

---

## 🌐 Langkah 2: Hubungkan dan Deploy ke Vercel

1. **Login ke Vercel**:
   - Buka [vercel.com](https://vercel.com) dan masuk menggunakan akun GitHub Anda (*Continue with GitHub*).
2. **Buat Project Baru**:
   - Di dashboard Vercel, klik tombol **Add New...** -> **Project**.
   - Cari repository `kost-putri-khadijah` yang baru saja Anda buat di daftar GitHub, lalu klik **Import**.
3. **Pengaturan Build & Deploy**:
   - Pada bagian *Configure Project*, biarkan pengaturannya secara *default* (karena ini adalah website statis HTML/CSS/JS murni, Vercel tidak memerlukan build command khusus).
   - Klik tombol **Deploy**.
4. **Selesai!**:
   - Vercel akan memproses deployment dalam beberapa detik.
   - Setelah selesai, Anda akan melihat layar sukses (*Congratulations!*) lengkap dengan tautan URL publik website Anda (contoh: `https://kost-putri-khadijah.vercel.app`).
   - Website **Kost Putri Khadijah** kini sudah online dan bisa diakses oleh siapa saja di internet!

---

## 🗄️ Catatan Penting untuk Database Google Sheets
Jika Anda ingin data form booking di website tersimpan ke **Google Sheets** Anda secara live:
1. Buka folder `backend/Code.gs` dari proyek ini.
2. Salin kodenya dan buat **Google Apps Script** baru di spreadsheet Google Sheets Anda.
3. Deploy sebagai **Web App** (akses: *Anyone*).
4. Masukkan URL Web App tersebut ke dalam file `db-client.js` pada konfigurasi endpoint Google Sheets Anda.
