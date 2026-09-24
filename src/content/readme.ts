export const readmeMarkdown = String.raw`# Rekap Pengelompokan Hutang (RE & KR) – Tarikan SAP

Website untuk merapikan tarikan SAP akun hutang (G/L 21202000, 21205000, dst.) dengan cara **menggabungkan baris bernilai plus ke baris RE/KR bernilai minus** yang punya kombinasi **G/L + Account + Assignment** yang sama. Semua proses berjalan **di browser** (tanpa server), sehingga data SAP tidak diunggah ke mana pun.

---

## 1. Tujuan

Pada tarikan SAP, satu tagihan (Assignment) sering terdiri dari beberapa baris:

- Baris **RE / KR** bernilai **minus** (invoice / tagihan awal),
- Baris **plus** dengan Type lain seperti **ZM, AB, KZ** (clearing / pembayaran / retensi yang belum ditagih).

Website ini menyisakan **satu baris RE/KR per grup** yang nilainya sudah berupa **netto**, lalu menghapus baris plus pasangannya. Baris yang tidak perlu digabung dibiarkan apa adanya.

---

## 2. Format File Input

| Item | Ketentuan |
|---|---|
| Format didukung | \`.xlsx\`, \`.xls\`, \`.csv\` |
| Sheet dibaca | Sheet pertama (atau pilih sheet jika lebih dari satu) |
| Baris header | Dideteksi otomatis (baris yang berisi \`G/L\` dan \`Account\`), pada contoh ada di baris 3 |
| Baris kosong | Diabaikan (SAP sering menyisipkan baris kosong antar grup) |

> \`.xls\` dan \`.xlsx\` **bukan format yang sama**. \`.xls\` adalah format lama (biner), \`.xlsx\` format modern. Website membaca keduanya menggunakan library SheetJS. Export SAP berformat \`.xls\` kadang sebenarnya berisi teks/HTML, biasanya tetap terbaca. Jika gagal, simpan ulang dari Excel sebagai \`.xlsx\`.

### Kolom yang dibaca

| Kolom Excel | Nama Header | Dipakai untuk |
|---|---|---|
| C | G/L | Kunci grup |
| D | Account | Kunci grup |
| E | Name | Ditampilkan |
| F | Pur. Doc. | Ditampilkan |
| G | Assignment | Kunci grup (angka **atau** teks) |
| H | DocumentNo | Ditampilkan |
| I | Type | Menentukan RE/KR atau bukan |
| J | Pstng Date | Ditampilkan |
| K | Amount in local cur. | Nilai yang dihitung |
| L | LCurr | Ditampilkan |
| M | Text | Ditampilkan |

### Pembacaan kolom berdasarkan header (urutan kolom tidak baku)

Kolom dikenali **hanya dari teks header**, bukan dari posisi huruf kolom. Urutan kolom boleh berbeda, dan kolom tambahan di luar daftar diabaikan.

1. Website memindai 30 baris pertama untuk mencari baris header (baris yang memuat \`G/L\`, \`Account\`, dan \`Assignment\`). Posisinya tidak harus baris 3.
2. Teks header dinormalisasi sebelum dicocokkan: \`trim\`, spasi ganda menjadi satu, non-breaking space menjadi spasi biasa, tidak sensitif huruf besar/kecil.
3. Header dipetakan ke nomor kolom, lalu semua baris data dibaca memakai peta tersebut.

Daftar header baku:
\`G/L\`, \`Account\`, \`Name\`, \`Pur. Doc.\`, \`Assignment\`, \`DocumentNo\`, \`Type\`, \`Pstng Date\`, \`Amount in local cur.\`, \`LCurr\`, \`Text\`

| Jenis | Header | Jika tidak ada |
|---|---|---|
| Wajib | \`G/L\`, \`Account\`, \`Assignment\`, \`DocumentNo\`, \`Type\`, \`Amount in local cur.\` | Proses dihentikan, pesan: "Header tidak ditemukan: ..." |
| Opsional | \`Name\`, \`Pur. Doc.\`, \`Pstng Date\`, \`LCurr\`, \`Text\` | Tetap diproses, kolom kosong |

Jika ada dua kolom dengan header yang sama, kolom pertama dipakai dan muncul peringatan kecil. Teks header harus tetap sama dengan daftar di atas (selain variasi spasi dan huruf besar/kecil).

### Format angka
Amount bisa berupa angka asli Excel, atau teks berformat Indonesia (\`-260.850.000\` atau \`1.234,56\`). Parser harus menangani keduanya. Tanda minus di depan atau di belakang (\`260.850-\`) juga dianggap minus.

---

## 3. Aturan Pemrosesan

### 3.1 Kunci grup
\`G/L\` + \`Account\` + \`Assignment\`, pencocokan **persis sama** setelah \`trim\` spasi. Assignment boleh angka (\`2300005231\`) atau teks (\`PREMI ALL RISK\`). Angka dan teks dibandingkan sebagai string.

### 3.2 Definisi
- **Plus**: Amount **> 0**, apa pun Type-nya.
- **Baris utama**: Type \`RE\` atau \`KR\` dengan Amount **< 0**.
- **Baris minus lain**: Type selain RE/KR yang minus (misalnya ZM minus). **Bukan** baris utama.

### 3.3 Keputusan per grup

| Kondisi grup | Tindakan |
|---|---|
| Tidak ada baris plus | **Dibiarkan apa adanya** (apa pun Type-nya) |
| Ada plus **dan** ada baris utama RE/KR | Semua plus dijumlahkan ke baris utama, baris plus **dihapus** |
| Ada plus tetapi **tidak ada** RE/KR minus | **Tidak diproses**, masuk daftar peringatan + dialog |
| Baris utama lebih dari satu | Semuanya dijumlahkan menjadi **satu baris** (atribut diambil dari baris utama pertama) |
| Netto hasil **> 0** | Baris tetap ditampilkan, diberi **penanda**, dan masuk Tabel 3 |
| Netto hasil = 0 | Baris tetap ditampilkan (nilai 0) dan diberi catatan |

### 3.4 Rumus
\`\`\`
Netto = (jumlah semua baris utama RE/KR minus) + (jumlah semua baris plus)
\`\`\`
Pembulatan dilakukan ke 2 desimal setelah penjumlahan untuk menghindari selisih floating point.

---

## 4. Contoh Perhitungan (dari data testing)

### G/L 21202000

| Account | Assignment | RE/KR | Plus (dihapus) | Netto |
|---|---|---|---|---|
| 321227 | 2300005231 | RE -260.850.000 | ZM 258.854.608 + ZM 197.743 | **-1.797.649** |
| 321227 | 2300005255 | RE -74.370.000 | ZM 70.651.499 + ZM 368.502 | **-3.349.999** |
| 321282 | 2300005406 | RE -194.888.250 | AB 185.143.838 + ZM 965.662 | **-8.778.750** |
| 330198 | 2300005326 | RE -165.864.600 | AB 116.105.220 + AB 33.623.762 | **-16.135.618** |
| 321255 | 2200024863 | RE -8.436.000 | tidak ada | dibiarkan |
| 321255 | 2200024899 | RE -4.662.000 | tidak ada | dibiarkan |

### G/L 21205000

| Account | Assignment | RE/KR | Plus (dihapus) | Netto |
|---|---|---|---|---|
| 341472 | 2300005272 | RE -36.144.930 | AB 34.337.684 + ZM 179.097 | **-1.628.149** |
| 341472 | 2300005276 | RE -105.450.000 | AB 100.177.500 + ZM 522.500 | **-4.750.000** |
| 341477 | PREMI ALL RISK | KR -416.999.192 | 3 AB @62.549.879 + 2 KZ @83.399.838 = 354.449.313 | **-62.549.879** |
| 341477 | PREMI EARTHQUAKE | KR -403.286.640 | 3 AB @60.492.996 + 2 KZ @80.657.328 = 342.793.644 | **-60.492.996** |
| 341343 | BIAYA HANDLING& | KR -12.724.006 | tidak ada | dibiarkan |
| 341342 | 2100000247 | ZM -1.961.847.158 | tidak ada | dibiarkan (minus ZM tanpa plus) |

---

## 5. Tampilan Website

Alur: **Upload file → klik "Proses" → tampil ringkasan + 3 tabel**.

### Ringkasan (kartu)
Total baris input, jumlah grup, jumlah grup digabung, jumlah baris dihapus, jumlah peringatan, jumlah netto positif.

### Tabel 1 – Hasil Akhir
Semua baris setelah penggabungan, urutan mengikuti file asli.
- Kolom sama dengan file input, ditambah kolom **Keterangan**:
  - \`Digabung (n baris plus)\`
  - \`Digabung dari n baris RE/KR\`
  - \`Netto positif\`
  - kosong jika tidak berubah.
- Baris hasil gabungan diberi warna hijau muda, netto positif diberi warna kuning/merah.
- Ada kotak pencarian dan filter G/L, Account, Type.
- Tombol **Unduh Excel (.xlsx)**.

### Tabel 2 – Peringatan: Plus Tanpa RE/KR
Kolom: **No Urut (nomor baris Excel asli)**, G/L, Account, Assignment, DocumentNo, Type, Amount, Text.
Saat proses selesai dan ada peringatan, muncul **dialog**:
> "Ada plus tanpa RE/KR di Assignment 2300005xxx, no urut 233, 234. Baris ini tidak diproses."

Dialog memuat ringkasan (jumlah grup dan daftar Assignment dengan no urutnya), tombol **Tutup** dan **Lihat Tabel**.

### Tabel 3 – Netto Positif
Baris hasil gabungan yang nilainya menjadi **positif**, lengkap dengan rincian: nilai RE/KR awal, total plus, netto, dan no urut baris asal. Diberi label peringatan agar diperiksa manual.

### Footer
Paling bawah halaman (area kontak): **Kontak: nasotp11@gmail.com · made by Nas · Klik README**. Link "Klik README" membuka halaman \`/readme\` di **tab baru** yang menampilkan teks README ini.

---

## 6. File Hasil Unduhan (.xlsx)

| Sheet | Isi |
|---|---|
| \`Hasil\` | Isi Tabel 1, kolom identik dengan tarikan SAP + kolom Keterangan |
| \`Peringatan\` | Isi Tabel 2 |
| \`Netto Positif\` | Isi Tabel 3 |
| \`Log Penggabungan\` | Jejak audit: baris plus yang dihapus (no urut asal, DocumentNo, Type, Amount) dan baris tujuan penggabungannya |

Nama file: \`Rekap_Hutang_YYYYMMDD_HHmm.xlsx\`. Angka disimpan sebagai **angka** (bukan teks) dengan format \`#,##0\`.

---

## 7. Teknologi

- React + Vite + TypeScript
- Tailwind CSS + shadcn/ui (tabel, dialog, badge, card)
- SheetJS (\`xlsx\`) untuk baca dan tulis Excel
- Tanpa backend dan tanpa database, semua proses di sisi klien

---

## 8. Struktur Kode yang Disarankan

\`\`\`
src/
  lib/
    parseSheet.ts      // baca file, deteksi header, normalisasi angka
    processDebt.ts     // logika pengelompokan & penggabungan (fungsi murni)
    exportExcel.ts     // buat file hasil unduhan
    types.ts
  components/
    UploadCard.tsx
    SummaryCards.tsx
    ResultTable.tsx
    WarningTable.tsx
    PositiveTable.tsx
    WarningDialog.tsx
    Footer.tsx
  pages/Index.tsx
\`\`\`

Logika inti disimpan di \`processDebt.ts\` sebagai fungsi murni agar mudah diuji.

---

## 9. Ketentuan Tambahan

- Baris **minus bertipe selain RE/KR** di dalam grup yang punya plus dibiarkan apa adanya (tidak ikut digabung).
- Plus **bertipe RE/KR** (mis. credit memo) diperlakukan sebagai baris plus biasa.
- Grup dengan netto tepat 0 tetap ditampilkan dengan nilai 0.
- Baris utama pertama (urutan file) menjadi "induk" yang atribut DocumentNo, Posting Date, dan Text-nya dipertahankan.

Ketentuan di atas diterapkan pada fungsi \`processDebt.ts\` bagian keputusan grup.

---

## 10. Privasi

Data tidak dikirim ke server mana pun. File hanya dibaca di memori browser dan hilang saat halaman ditutup.

---

## 11. Kontak

**nasotp11@gmail.com** · made by Nas`;
