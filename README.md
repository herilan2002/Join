# ClipForge AI

Prototype aplikasi web untuk membuat rencana auto-clip dari video panjang.

## Menjalankan

Buka `index.html` langsung di browser modern, atau jalankan server lokal:

```bash
python3 -m http.server 8080
```

Lalu buka `http://localhost:8080`.

## Fitur MVP

- Upload video dengan drag-and-drop.
- Pilihan gaya clip, jumlah clip, dan subtitle otomatis.
- Analisis momen berbasis timeline untuk menghasilkan clip plan.
- Preview segmen video.
- Export rencana edit dalam format JSON.

Catatan: versi ini adalah prototype frontend. Untuk auto-clipping AI produksi, sambungkan endpoint backend untuk transkripsi, deteksi hook/scene, dan rendering MP4.
