# Panduan Menghubungkan ke Google Sheets (Spreadsheet)

Proyek **Landing Page Agensi Digital UMKM** sudah siap langsung diuji secara live di Studio, dan siap dihubungkan ke Google Spreadsheet kapan saja:

1. Buka [sheets.new](https://sheets.new) untuk membuat Google Spreadsheet baru.
2. *(Opsional)* Impor file CSV di folder `schema/` agar header & contoh data langsung terisi.
3. Klik menu **Extensions → Apps Script**.
4. Hapus isi awal, lalu salin seluruh isi file `backend/Code.gs` dan tempel ke editor Apps Script, kemudian klik **Save**.
5. Klik **Deploy → New deployment** → pilih **Web app**:
   - **Execute as**: Me
   - **Who has access**: Anyone
6. Salin **Web App URL** yang muncul, lalu tempel di tab **Database & Spreadsheet** pada Studio (atau panggil `AppDB.setSheetsUrl(url)`).
