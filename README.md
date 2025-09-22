# 🧬 AI Interactive Learning: Genetic Algorithm & CSP

> Laporan interaktif yang mengeksplorasi dua konsep fundamental dalam Artificial Intelligence: **Genetic Algorithm (GA)** dan **Constraint Satisfaction Problem (CSP)** melalui studi kasus yang relevan dan simulasi yang dapat diinteraksikan.

## 🎯 Tujuan Proyek

Proyek ini bertujuan untuk memberikan pemahaman mendalam tentang:

1. **Genetic Algorithm (GA)** - Algoritma optimasi yang terinspirasi dari evolusi biologis
2. **Constraint Satisfaction Problem (CSP)** - Metode penyelesaian masalah dengan batasan-batasan tertentu

Kedua konsep ini dijelaskan melalui studi kasus nyata yang mudah dipahami, disertai dengan simulasi interaktif yang memungkinkan pengguna untuk bereksperimen dengan parameter dan melihat hasil secara real-time.

## ✨ Fitur Utama

### 🎬 Genetic Algorithm: Sistem Rekomendasi Netflix
- **Simulasi Evolusi Model Rekomendasi** - Lihat bagaimana algoritma genetika "mengevolusikan" model rekomendasi film
- **Parameter Kontrol Interaktif** - Ubah tingkat mutasi, ukuran populasi, dan target preferensi secara real-time
- **Visualisasi Kromosom** - Setiap model rekomendasi ditampilkan sebagai kromosom dengan gen-gen yang dapat dipahami
- **Grafik Evolusi Fitness** - Pantau perkembangan kualitas solusi dari generasi ke generasi
- **Sistem Rekomendasi Dinamis** - Lihat hasil rekomendasi film berdasarkan model terbaik yang berkembang
- **Log Evolusi Detail** - Catat setiap langkah proses seleksi, crossover, dan mutasi

### 🎭 Constraint Satisfaction Problem: Pemilihan Kursi Bioskop
- **Simulasi Pemilihan Kursi Interaktif** - Atur ketersediaan kursi dan cari solusi optimal
- **Multiple Constraint Types** - Tiga jenis batasan: bersebelahan, social distancing, dan couple seats
- **Visualisasi Proses Pencarian** - Saksikan algoritma mencari solusi step-by-step dengan animasi
- **Mode Edit Kursi** - Kustomisasi layout bioskop untuk testing skenario berbeda
- **Speed Control** - Atur kecepatan animasi untuk analisis yang lebih detail
- **Log Pencarian Real-time** - Ikuti setiap langkah backtracking dan constraint checking

## 🚀 Cara Menjalankan

### Metode 1: Buka Langsung di Browser
```bash
# Clone repository
git clone https://github.com/feb027/AI-CSP-GA.git
cd AI-CSP-GA

# Buka file index.html di browser favorit Anda
# Atau klik dua kali pada file index.html
```

### Metode 2: Menggunakan Live Server (Recommended)
```bash
# Jika menggunakan VS Code dengan Live Server extension
# 1. Buka folder proyek di VS Code
# 2. Klik kanan pada index.html
# 3. Pilih "Open with Live Server"

# Atau menggunakan Python simple server
python -m http.server 8000
# Kemudian buka http://localhost:8000
```

### Metode 3: Menggunakan Node.js
```bash
# Install http-server secara global
npm install -g http-server

# Jalankan server
http-server

# Buka URL yang ditampilkan di terminal
```

## 🛠️ Keputusan Teknis

### Arsitektur Aplikasi
- **Frontend-Only Application** - Dipilih untuk kemudahan deployment dan aksesibilitas
- **Vanilla JavaScript** - Tidak menggunakan framework untuk menunjukkan logika algoritma yang murni
- **CSS Grid & Flexbox** - Untuk layout responsif yang modern
- **Canvas API** - Untuk grafik evolusi fitness yang smooth dan interaktif

### Algoritma Implementation

#### Genetic Algorithm
```javascript
// Representasi Kromosom
const chromosome = {
    action: 0.7,   // Bobot preferensi genre aksi (0-1)
    actorA: 0.8,   // Bobot preferensi aktor tertentu (0-1)
    short: 0.3     // Bobot preferensi durasi pendek (0-1)
}

// Fungsi Fitness menggunakan Euclidean Distance
fitness = 1 / (1 + distance_to_target)
```

**Mengapa Euclidean Distance?**
- Mengukur "jarak" antara preferensi target dengan model rekomendasi
- Semakin dekat dengan target, semakin tinggi fitness
- Formula yang intuitif dan mudah divisualisasikan

#### Constraint Satisfaction Problem
```javascript
// Representasi Variabel dan Domain
const variables = ['Orang_1', 'Orang_2', 'Orang_3'];
const domain = availableSeats; // Array kursi yang tersedia

// Constraint Types
const constraints = {
    unique: (assignments) => new Set(assignments).size === assignments.length,
    adjacent: (seats) => seats.every((seat, i) => 
        i === 0 || seat.col === seats[i-1].col + 1),
    sameRow: (seats) => seats.every(seat => seat.row === seats[0].row)
}
```

**Mengapa Backtracking Search?**
- Algoritma yang guaranteed menemukan solusi jika ada
- Mudah untuk divisualisasikan step-by-step
- Efisien untuk problem space yang relatif kecil seperti kursi bioskop

### Design Patterns

#### Observer Pattern
Digunakan untuk sinkronisasi antara kontrol parameter dan visualisasi:
```javascript
// Parameter changes trigger visualization updates
targetActionSlider.addEventListener('input', () => {
    updateTarget();
    updateGAVisualization();
    updateRecommendations();
});
```

#### State Management
State terpusat untuk setiap simulasi memudahkan debugging dan consistency:
```javascript
const gaState = {
    population: [],
    generation: 0,
    fitnessHistory: { best: [], average: [] },
    elitismEnabled: false
};
```

### UI/UX Decisions

#### Color Scheme
- **Netflix Red (#E50914)** - Untuk consistency dengan tema rekomendasi film
- **Dark Theme** - Mengurangi eye strain dan memberikan feel modern
- **Cinema Blue (#3498db)** - Untuk section CSP yang bertemakan bioskop

#### Interactive Elements
- **Tooltip System** - Penjelasan konsep AI tanpa mengacaukan flow reading
- **Real-time Feedback** - Setiap perubahan parameter langsung terlihat efeknya
- **Progressive Disclosure** - Informasi detail tersedia saat dibutuhkan

#### Animation Strategy
- **Controlled Speed** - User dapat mengatur kecepatan untuk keperluan pembelajaran
- **Non-blocking** - Animasi tidak mengganggu interaksi lain
- **Meaningful Motion** - Setiap animasi memiliki purpose untuk pemahaman algoritma

## 📚 Konsep yang Dipelajari

### Genetic Algorithm
- **Populasi dan Individu** - Koleksi solusi kandidat
- **Crossover (Kawin Silang)** - Kombinasi dua parent menghasilkan offspring
- **Mutasi** - Perubahan acak untuk menjaga diversitas
- **Seleksi** - Memilih individu terbaik untuk generasi berikutnya
- **Elitisme** - Mempertahankan individu terbaik

### Constraint Satisfaction Problem
- **Variabel** - Entitas yang perlu diberi nilai
- **Domain** - Kemungkinan nilai untuk setiap variabel
- **Constraint** - Aturan yang harus dipenuhi
- **Backtracking** - Metode pencarian dengan undo untuk solusi optimal
- **Constraint Propagation** - Pengurangan domain berdasarkan constraint

## 🎨 Styling dan Responsivitas

- **Mobile-First Design** - Optimized untuk berbagai ukuran layar
- **CSS Custom Properties** - Untuk tema yang konsisten dan mudah di-maintain
- **Smooth Transitions** - Memberikan feedback visual yang natural
- **Accessible Colors** - Kontras yang memenuhi WCAG guidelines

## 🤝 Kontribusi

Proyek ini adalah hasil kerja kelompok untuk mata kuliah AI. Kontribusi berupa:
- Bug reports
- Feature suggestions  
- Perbaikan dokumentasi
- Optimisasi algoritma

## 📄 Lisensi

MIT License - Bebas untuk digunakan dan dimodifikasi untuk keperluan edukasi.

---

> 💡 **Tips**: Cobalah berbagai kombinasi parameter untuk melihat bagaimana algoritma beradaptasi dengan kondisi yang berbeda. Ini adalah cara terbaik untuk memahami kekuatan dan keterbatasan setiap metode!