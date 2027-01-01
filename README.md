# Hutang Rapih

Buatkan web app "Rekap Pengelompokan Hutang (RE & KR)" untuk merapikan tarikan SAP akun hutang. Semua proses berjalan 100% di browser (tanpa backend, tanpa database, tanpa login). Data tidak boleh dikirim ke server.

Tech stack

React + Vite + TypeScript, Tailwind CSS, shadcn/ui (Card, Table, Dialog, Badge, Button, Input, Tabs), library xlsx (SheetJS) untuk baca dan tulis Excel. Bahasa antarmuka: Bahasa Indonesia. Desain bersih, profesional, responsif, mendukung tampilan tabel lebar dengan scroll horizontal dan header tabel sticky.

Alur pengguna
Halaman utama berisi kartu upload (drag & drop atau pilih file). Format: .xlsx, .xls, .csv.
Setelah file dipilih, tampilkan nama file, jumlah baris terbaca, dan tombol Proses.
Setelah klik Proses, tampilkan: kartu ringkasan, lalu 3 tabel (Tabel 1, 2, 3) dalam satu halaman (boleh dengan Tabs atau tersusun vertikal, pilih yang paling jelas), dan tombol Unduh Excel.
Jika ada peringatan, tampilkan dialog otomatis (lihat bagian Dialog).
Tombol Reset untuk mengosongkan dan upload ulang.
Membaca file (PENTING: urutan kolom tidak baku)

Kolom dikenali hanya berdasarkan teks header, bukan posisi kolom.

Pindai maksimal 30 baris pertama untuk mencari baris header, yaitu baris yang memuat header G/L, Account, dan Assignment. Baris di atasnya (kosong/judul) diabaikan.
Normalisasi teks header sebelum mencocokkan: trim, spasi ganda jadi satu, non-breaking space (\u00A0) jadi spasi, tidak sensitif huruf besar/kecil.
Header baku: G/L, Account, Name, Pur. Doc., Assignment, DocumentNo, Type, Pstng Date, Amount in local cur., LCurr, Text.
Wajib: G/L, Account, Assignment, DocumentNo, Type, Amount in local cur.. Jika ada yang tidak ditemukan, hentikan proses dan tampilkan pesan error merah: "Header tidak ditemukan: ...".
Opsional: Name, Pur. Doc., Pstng Date, LCurr, Text. Jika tidak ada, kolomnya kosong.
Kolom lain di luar daftar diabaikan. Jika ada header ganda, pakai yang pertama dan tampilkan peringatan kecil.
Baris data: semua baris setelah header. Lewati baris yang kosong (SAP sering menyisipkan baris kosong antar grup). Sebuah baris dianggap kosong jika G/L, Account, dan Amount semuanya kosong.
Simpan nomor baris Excel asli setiap baris sebagai rowNo. Ini dipakai sebagai "No Urut" di peringatan.
Parser angka Amount harus menangani: angka asli Excel, teks format Indonesia (-260.850.000, 1.234,56), teks format US (1,234.56), dan minus di belakang (260.850-). Nilai yang tidak bisa dibaca dianggap error pada baris itu dan dilaporkan di peringatan.
Type: trim dan uppercase saat dibandingkan. G/L, Account, Assignment: ubah ke string dan trim (Assignment bisa angka atau teks seperti PREMI ALL RISK).
Untuk .xls dan .csv, coba baca dengan SheetJS. Jika gagal, tampilkan pesan agar file disimpan ulang sebagai .xlsx.
Logika pemrosesan (tulis sebagai fungsi murni di src/lib/processDebt.ts)

Kunci grup = G/L + Account + Assignment (cocok persis setelah trim, sebagai string).

Definisi:

Plus: Amount > 0, apa pun Type-nya.
Baris utama: Type RE atau KR dengan Amount < 0.
Baris minus lain: Type selain RE/KR yang minus (contoh ZM minus). Bukan baris utama.

Keputusan per grup:

Tidak ada baris plus → semua baris grup dibiarkan apa adanya, apa pun Type-nya.
Ada plus dan ada baris utama RE/KR → jumlahkan semua plus ke baris utama, lalu hapus baris plus. Jika baris utama lebih dari satu, jumlahkan semuanya menjadi satu baris (atribut DocumentNo, Pstng Date, Text, Pur. Doc., Name diambil dari baris utama pertama menurut urutan file). Baris minus lain dibiarkan apa adanya.
Ada plus tetapi tidak ada baris utama RE/KR → grup tidak diproses (semua baris dibiarkan), lalu baris plus dimasukkan ke daftar Peringatan.
Netto hasil > 0 → baris tetap ditampilkan, diberi penanda, dan dimasukkan ke Tabel 3.
Netto = 0 → baris tetap ditampilkan dengan nilai 0 dan keterangan "Netto nol".

Rumus: Netto = jumlah baris utama (minus) + jumlah semua plus. Bulatkan ke 2 desimal setelah penjumlahan (Math.round(x*100)/100) untuk menghindari selisih floating point.

Urutan baris hasil mengikuti urutan file asli. Fungsi mengembalikan: resultRows, warnings, positiveNet, removedLog, stats.

Tampilan hasil

Kartu ringkasan: Total baris input, Jumlah grup, Grup digabung, Baris plus dihapus, Peringatan, Netto positif.

Tabel 1 – Hasil Akhir

Kolom: G/L, Account, Name, Pur. Doc., Assignment, DocumentNo, Type, Pstng Date, Amount, LCurr, Text, Keterangan.
Keterangan berisi: "Digabung (n baris plus)", "Digabung dari n baris RE/KR", "Netto positif", atau kosong.
Baris hasil gabungan diberi latar hijau muda; netto positif diberi latar kuning/merah muda.
Angka format ribuan Indonesia (-1.797.649), rata kanan, minus berwarna merah.
Kotak pencarian (semua kolom) dan filter G/L, Account, Type, Keterangan.
Pagination atau virtual scroll agar lancar untuk ribuan baris.

Tabel 2 – Peringatan: Plus tanpa RE/KR

Kolom: No Urut (nomor baris Excel asli), G/L, Account, Assignment, DocumentNo, Type, Amount, Text.
Jika kosong, tampilkan pesan hijau "Tidak ada peringatan".

Tabel 3 – Netto Positif

Kolom: No Urut baris asal, G/L, Account, Assignment, RE/KR awal, Total plus, Netto, Text.
Diberi badge peringatan agar diperiksa manual. Jika kosong, tampilkan "Tidak ada netto positif".
Dialog peringatan

Jika warnings tidak kosong, setelah proses tampilkan Dialog dengan isi: "Ada plus tanpa RE/KR di Assignment [Assignment], no urut [rowNo, rowNo, ...]." (satu baris per grup Assignment, dengan G/L dan Account). Tombol: Tutup dan Lihat Tabel (scroll ke Tabel 2).

Unduh Excel

Tombol Unduh Excel (.xlsx) menghasilkan file Rekap_Hutang_YYYYMMDD_HHmm.xlsx dengan sheet:

Hasil (isi Tabel 1, angka disimpan sebagai angka dengan format #,##0, lebar kolom rapi, header tebal, freeze pane header)
Peringatan (isi Tabel 2)
Netto Positif (isi Tabel 3)
Log Penggabungan (jejak audit: setiap baris plus yang dihapus dengan no urut asal, DocumentNo, Type, Amount, dan Assignment/DocumentNo baris tujuan)
Footer / area kontak dan halaman README (wajib)

Di paling bawah halaman, tampilkan footer terpusat (area kontak): Kontak: nasotp11@gmail.com · made by Nas · Klik README

Email berupa link mailto:nasotp11@gmail.com.
Teks "Klik README" adalah link ke route /readme yang terbuka di tab baru (target="_blank" dan rel="noopener noreferrer").
Buat halaman /readme (tambahkan route di react-router) yang menampilkan seluruh teks README pada bagian LAMPIRAN di bawah. Simpan teksnya sebagai string markdown di src/content/readme.ts, lalu render dengan react-markdown + remark-gfm (agar tabel tampil). Gaya bacaan rapi: lebar maksimal ~800px, di tengah, tabel bisa scroll horizontal, judul halaman "README – Rekap Pengelompokan Hutang (RE & KR)". Halaman ini juga punya footer kontak yang sama.
Halaman /readme harus bisa dibuka langsung lewat URL (pastikan routing SPA tidak menghasilkan 404).
Struktur kode
src/lib/parseSheet.ts    // baca file, deteksi header, peta kolom, parser angka
src/lib/processDebt.ts   // logika grup & penggabungan (fungsi murni)
src/lib/exportExcel.ts   // buat file unduhan
src/lib/types.ts
src/components/UploadCard.tsx, SummaryCards.tsx, ResultTable.tsx,
  WarningTable.tsx, PositiveTable.tsx, WarningDialog.tsx, Footer.tsx
src/pages/Index.tsx
Patokan hasil yang benar (untuk verifikasi internal saat membangun; jangan tampilkan di website)
G/L 21202000, Account 321227, Assignment 2300005231: RE -260.850.000 + ZM 258.854.608 + ZM 197.743 → satu baris RE = -1.797.649, dua baris ZM hilang.
Assignment 2300005255: -3.349.999. Assignment 2300005406: -8.778.750. Assignment 2300005326: -16.135.618.
G/L 21205000, Account 341472, Assignment 2300005272: -1.628.149; Assignment 2300005276: -4.750.000.
Account 341477, Assignment PREMI ALL RISK: KR -416.999.192 + 3 AB + 2 KZ (total 354.449.313) → satu baris KR -62.549.879.
Assignment PREMI EARTHQUAKE: KR -403.286.640 + plus 342.793.644 → -60.492.996.
Grup tanpa plus (RE tunggal, KR tunggal, ZM minus tunggal seperti Assignment 2100000247) → tidak berubah.
Grup dengan plus tetapi tanpa RE/KR → masuk Tabel 2 + dialog dengan no urut yang benar.
Grup yang netto-nya positif → masuk Tabel 3 dan bertanda.
File dengan urutan kolom berbeda atau kolom tambahan tetap terbaca.
File tanpa salah satu header wajib → pesan error jelas, tidak crash.

Buat kode yang rapi, beri komentar singkat pada fungsi logika inti, dan pastikan tidak ada data yang dikirim keluar dari browser.

LAMPIRAN: Isi README

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://aginghu.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/ccbacbeb-b373-4ce2-84d2-e82492d1955b).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
