# PRINTPULSE

Prototipe website untuk cek antrean dan pesan cetak di Fotokopi Fajar Putra (depan Unpas Tamansari).

## Cara menjalankan
Buka `index.html` di browser. Tidak perlu server atau instalasi.
Untuk melihat simulasi dua sisi, buka halaman di dua tab (pelanggan dan Mode petugas).

## Fitur
1. Rekomendasi waktu kunjungan (memakai antrean sekarang, pola keramaian, lama pengerjaan, dan deadline)
2. Checklist persiapan dokumen
3. Unggah dokumen yang akan dicetak (PDF, Word, PPT, JPG, PNG; perkiraan jumlah halaman PDF otomatis)
4. Pilihan spesifikasi cetak (jenis, kertas, halaman, salinan, sisi, jilid)
5. Rincian harga berdasarkan pilihan cetak
6. Konfirmasi pesanan (kode pesanan dan nomor antrean otomatis)
7. Konfirmasi pembayaran manual (transfer, QRIS, tunai; unggah bukti; verifikasi di Mode petugas)
8. Informasi layanan dan tombol WhatsApp

## Yang perlu diganti sebelum dipakai nyata
Semua ada di bagian `KONFIGURASI` paling atas `script.js`:
- `wa`: nomor WhatsApp toko (format 62..., tanpa +)
- `rek`: bank, nomor rekening, atas nama
- harga (`SVC`, `PAPER`, `BIND`), jam buka, batas ukuran berkas

## Catatan prototipe
Tidak ada server. Berkas dan bukti bayar tidak dikirim ke mana pun (hanya nama dan ukurannya
yang disimpan di browser), jadi berkas asli dikirim lewat WhatsApp. Data antrean dan pesanan
disimpan di localStorage browser.
