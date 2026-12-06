[README.md](https://github.com/user-attachments/files/35929376/README.md)
# Galeri Perkahwinan Haiqal & Farhanah

Laman web guestbook perkahwinan berasaskan HTML, CSS, JavaScript dan Firebase. Reka bentuk menggunakan gaya **Elegant Wedding Editorial**: tona ivory, champagne, burgundy dan sage, tipografi serif, garisan halus serta susun atur minimalis tanpa animasi kartun.

## Fungsi
- Tetamu mengambil gambar atau memilih gambar daripada telefon.
- Tetamu menulis nama dan ucapan ringkas.
- Gambar asal disimpan dalam Firebase Storage; thumbnail dan ucapan disimpan dalam Cloud Firestore.
- Pemilik log masuk melalui Firebase Authentication.
- Pemilik boleh melihat galeri, menyimpan satu gambar, memuat turun semua gambar dalam ZIP, memuat turun ucapan TXT dan memadam kiriman.

## Fail projek
- `index.html` — struktur laman web.
- `style.css` — reka bentuk responsif.
- `app.js` — fungsi tetamu, pemilik dan Firebase.
- `firebase-config.js` — konfigurasi Firebase.
- `firestore.rules` — peraturan akses Firestore.
- `storage.rules` — peraturan akses Storage.
- `.github/workflows/pages.yml` — penerbitan automatik GitHub Pages.

## A. Sediakan Firebase
1. Buka https://console.firebase.google.com/ dan cipta projek.
2. Tambah aplikasi jenis **Web**. Salin objek `firebaseConfig`.
3. Buka `firebase-config.js` dan gantikan semua nilai `GANTIKAN...` dengan konfigurasi projek. Isikan `OWNER_EMAIL` dengan e-mel pemilik.
4. Firebase Console → Authentication → Sign-in method → aktifkan **Email/Password**.
5. Authentication → Users → Add user. Cipta akaun menggunakan e-mel pemilik dan kata laluan yang kukuh.
6. Buka butiran pengguna tersebut dan salin **User UID**.
7. Firestore Database → Create database.
8. Storage → Get started dan sediakan bucket.

## B. Tetapkan peraturan keselamatan
1. Dalam `firestore.rules`, gantikan `GANTIKAN_DENGAN_UID_PEMILIK` dengan UID pemilik.
2. Tampal kandungan fail itu di Firebase Console → Firestore Database → Rules → Publish.
3. Dalam `storage.rules`, gantikan placeholder UID yang sama.
4. Tampal kandungan fail itu di Firebase Console → Storage → Rules → Publish.

**Penting:** UID dalam kedua-dua fail Rules mestilah UID akaun pemilik yang sama. Jangan gunakan e-mel atau kata laluan sebagai ganti UID. Peraturan ini membenarkan tetamu membuat kiriman, tetapi hanya UID pemilik membaca dan memadam data.

## C. Terbitkan ke GitHub Pages
1. Cipta repository GitHub baharu.
2. Muat naik semua fail projek termasuk folder `.github/workflows/`.
3. Pastikan branch utama bernama `main`.
4. Repository → Settings → Pages → Build and deployment → Source: **GitHub Actions**.
5. Tunggu workflow `Deploy ke GitHub Pages` selesai. URL laman akan dipaparkan dalam bahagian Pages.
6. Firebase Console → Authentication → Settings → Authorized domains → tambah domain GitHub Pages, contohnya `nama-akaun.github.io` (tanpa `https://` atau laluan repository).

## D. Ujian sebelum majlis
1. Buka URL laman menggunakan telefon sebagai tetamu.
2. Hantar satu gambar berserta nama dan ucapan.
3. Log masuk melalui pautan **Akses pemilik majlis**.
4. Pastikan kiriman muncul dalam panel pemilik.
5. Uji simpan gambar, muat turun ZIP, muat turun TXT dan fungsi padam.
6. Uji juga menggunakan telefon atau pelayar lain untuk memastikan kiriman tetamu masuk ke projek Firebase yang sama.

## Nota penting
- Jangan muat naik fail service-account JSON atau private key ke GitHub.
- `firebase-config.js` mengandungi konfigurasi aplikasi web yang digunakan oleh frontend. Keselamatan data bergantung pada Firebase Security Rules dan konfigurasi Authentication.
- Peraturan membenarkan sesiapa sahaja menghantar gambar. Untuk mengurangkan spam, pertimbangkan App Check, had penggunaan dan pemantauan kuota Firebase sebelum majlis.
- Saiz gambar asal yang diterima oleh aplikasi dihadkan kepada 15 MB pada bahagian pelayar dan 8 MB pada Firebase Storage. Oleh itu, gambar melebihi 8 MB akan ditolak oleh Storage.
- Pakej ZIP memerlukan pustaka JSZip dan sambungan internet semasa memuatkan pustaka CDN.
- GitHub Pages menyediakan laman statik sahaja; Firebase digunakan untuk pangkalan data, storan gambar dan pengesahan pemilik.

## Jalankan secara setempat
Dalam folder projek, jalankan:
`python -m http.server 8000`
Kemudian buka `http://localhost:8000`. Jangan uji dengan membuka `index.html` terus melalui `file://`.
