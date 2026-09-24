# Pemisah G/L di Sheet Hasil

## Perubahan
- Bentuk data khusus ekspor sheet **Hasil** dengan satu baris kosong ketika nilai **G/L** berubah dari baris sebelumnya.
- Jangan menambah baris kosong sebelum data pertama atau setelah data terakhir.
- Pertahankan tiga sheet lain, data hasil pemrosesan, dan tabel di layar tanpa perubahan.
- Pastikan baris pemisah benar-benar kosong dan tidak menerima format/warna baris data.

## Verifikasi
- Ekspor contoh dengan beberapa kelompok G/L dan periksa posisi serta isi baris kosong.
- Pastikan format angka, header, lebar kolom, dan freeze header tetap berlaku.
- Muat ulang hasil ekspor untuk memastikan parser tetap melewati baris kosong.

## Detail teknis
- Perubahan hanya pada `src/lib/exportExcel.ts`.
- Penyisipan dilakukan pada salinan baris untuk ekspor setelah `resultRows` tersedia, tanpa mengubah logika pemrosesan.
