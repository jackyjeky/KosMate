# KosMate

KosMate adalah prototipe website kebutuhan anak kos di Malang. Tampilan beranda, detail kos, pembayaran, dan percakapan mengikuti mockup bagian 2.4.3. Palet utamanya memakai hijau mint `#a8e6cf`.

## Menjalankan proyek

Dari folder yang memuat README ini, jalankan perintah berikut lalu buka `http://localhost:8000` di browser. Di Windows, gunakan `python` bila `python3` tidak tersedia.

```sh
python3 -m http.server 8000 --directory dist
```

Folder `dist/` bisa langsung dipublikasikan di hosting statis. Proyek memakai HTML, CSS, dan JavaScript dengan font dan gambar lokal.

## Mencoba alur utama

- **Home** menyediakan pencarian, enam layanan (KosKos, KosShop, KosClean, KosGalon, KosFood, dan KosWash), kartu penyedia, serta rekomendasi. Pilih kategori untuk membuka katalog. Hasil bisa difilter berdasarkan harga, radius, dan rating, ditampilkan sebagai daftar atau kartu, serta dibandingkan hingga tiga pilihan.
- **Detail kos** menampilkan harga per bulan, area, dan fasilitas pribadi serta umum. Favorit dan empat pilihan terakhir yang dilihat juga tersedia di profil.
- **Checkout** menerima jumlah, tanggal, area, catatan opsional, dan pilihan metode pembayaran demo. Total dihitung dari harga satuan dikali jumlah.
- **Activity** menampilkan pesanan aktif dan riwayat. Buka pesanan untuk melihat ringkasan, melanjutkan tahap simulasi, atau membatalkan pesanan yang masih menunggu.
- **Chat** menyediakan percakapan per mitra, pilihan pesan cepat, dan riwayat draf lokal.
- **Rencanaku** mendukung tambah, ubah, hapus, tandai selesai, hitung biaya, dan ekspor CSV. Pengguna juga dapat mengelola draf mitra lokal atau mengubah nama panggilan dan area kos.

## Struktur source code

| Lokasi | Kegunaan |
| --- | --- |
| `dist/index.html` | Kerangka halaman, navigasi, pencarian, dan dialog |
| `dist/styles.css` | Warna, tipografi, komponen, dan tata letak responsif |
| `dist/data.js` | Ikon, area, enam kategori layanan, dan sebelas penyedia contoh |
| `dist/views.js` | Tampilan beranda, katalog, detail, pesanan, chat, profil, dan rencana |
| `dist/app.js` | Navigasi berbasis hash, formulir, filter, perhitungan, dan penyimpanan |
| `dist/assets/` | Foto ilustrasi, font, ikon, dan catatan sumber aset |

Warna utama berada di `:root` dalam `styles.css`. Koleksi `baseListings` di `data.js` memuat data contoh, termasuk foto dan kelompok fasilitas setiap kos.

## Penyimpanan dan simulasi

Favorit, rencana, draf mitra, pesanan, dan percakapan disimpan di `localStorage` dengan kunci `kosmate-v1`. Versi ini membaca data lokal dari versi sebelumnya. Setiap browser dan domain memiliki penyimpanan sendiri. Pilihan perbandingan berlaku selama halaman terbuka.

Nama penyedia, harga, ulasan, ketersediaan, foto, dan jarak merupakan ilustrasi. Checkout hanya mencatat pesanan demo di perangkat. Metode COD, GoPay, DANA, dan transfer bank tidak menagih pembayaran. Percakapan tidak dikirim kepada mitra. Peta merupakan ilustrasi area; tautan Google Maps membuka area umum yang dipilih.

Layar masuk dan daftar merupakan simulasi antarmuka. Email, nomor telepon, dan kata sandi tidak disimpan atau dikirim. Profil menggunakan nama panggilan dan area yang dipilih. Foto dan referensi visual dicatat di `dist/assets/sources.txt`.
