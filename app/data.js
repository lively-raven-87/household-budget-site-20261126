// Contoh isi Dana Rumah untuk bulan November 2026. Semua angka dalam rupiah.
// Dipakai hanya saat pertama kali situs dibuka; sesudah itu transaksi,
// anggaran dan tujuan hidup di localStorage peramban.
// Skrip klasik (bukan module: file:// memblokir CORS module).
var SAMPLE = {
  month: 'November 2026',
  income: 12500000,
  categories: [
    { id: 'belanja', label: 'Belanja Harian', cap: 3000000, color: '#2e7d5b', about: 'Pasar, warung, dan kebutuhan dapur' },
    { id: 'rumah', label: 'Rumah & Tagihan', cap: 2500000, color: '#1f6f8b', about: 'Listrik, air, internet, dan iuran' },
    { id: 'transport', label: 'Transportasi', cap: 1200000, color: '#b7791f', about: 'Bensin, tol, dan ojek' },
    { id: 'pendidikan', label: 'Pendidikan', cap: 1500000, color: '#6a4c93', about: 'SPP, buku, dan kursus anak' },
    { id: 'tabungan', label: 'Tabungan', cap: 2000000, color: '#2b6cb0', about: 'Dana yang disisihkan tiap gajian' },
    { id: 'hiburan', label: 'Hiburan & Lainnya', cap: 800000, color: '#c05621', about: 'Jajan, nonton, dan keperluan tak terduga' },
  ],
  tx: [
    { id: 't01', date: '2026-11-01', note: 'Gaji bulanan', cat: 'pemasukan', sum: 12500000, kind: 'in' },
    { id: 't02', date: '2026-11-02', note: 'Belanja pasar mingguan', cat: 'belanja', sum: 425000, kind: 'out' },
    { id: 't03', date: '2026-11-03', note: 'Token listrik', cat: 'rumah', sum: 350000, kind: 'out' },
    { id: 't04', date: '2026-11-04', note: 'Bensin motor', cat: 'transport', sum: 80000, kind: 'out' },
    { id: 't05', date: '2026-11-05', note: 'SPP sekolah anak', cat: 'pendidikan', sum: 900000, kind: 'out' },
    { id: 't06', date: '2026-11-06', note: 'Pindah ke rekening tabungan', cat: 'tabungan', sum: 2000000, kind: 'out' },
    { id: 't07', date: '2026-11-09', note: 'Belanja bulanan supermarket', cat: 'belanja', sum: 780000, kind: 'out' },
    { id: 't08', date: '2026-11-10', note: 'Tagihan internet', cat: 'rumah', sum: 320000, kind: 'out' },
    { id: 't09', date: '2026-11-12', note: 'Buku dan alat tulis', cat: 'pendidikan', sum: 215000, kind: 'out' },
    { id: 't10', date: '2026-11-14', note: 'Ojek online ke kantor', cat: 'transport', sum: 65000, kind: 'out' },
    { id: 't11', date: '2026-11-15', note: 'Nonton bioskop keluarga', cat: 'hiburan', sum: 180000, kind: 'out' },
    { id: 't12', date: '2026-11-16', note: 'Belanja pasar mingguan', cat: 'belanja', sum: 390000, kind: 'out' },
    { id: 't13', date: '2026-11-18', note: 'Air PDAM', cat: 'rumah', sum: 145000, kind: 'out' },
    { id: 't14', date: '2026-11-20', note: 'Jajan akhir pekan', cat: 'hiburan', sum: 95000, kind: 'out' },
    { id: 't15', date: '2026-11-22', note: 'Bensin mobil', cat: 'transport', sum: 200000, kind: 'out' },
    { id: 't16', date: '2026-11-24', note: 'Belanja pasar mingguan', cat: 'belanja', sum: 410000, kind: 'out' },
    { id: 't17', date: '2026-11-25', note: 'Kursus bahasa anak', cat: 'pendidikan', sum: 350000, kind: 'out' },
    { id: 't18', date: '2026-11-26', note: 'Iuran keamanan lingkungan', cat: 'rumah', sum: 75000, kind: 'out' },
  ],
  goals: [
    { id: 'g1', name: 'Dana Darurat', target: 10000000, have: 6250000, about: 'Enam bulan pengeluaran pokok' },
    { id: 'g2', name: 'Liburan Keluarga', target: 5000000, have: 2100000, about: 'Liburan akhir tahun ke pantai' },
    { id: 'g3', name: 'DP Motor Baru', target: 8000000, have: 3400000, about: 'Ganti motor lama yang sering mogok' },
  ],
  tips: [
    { head: 'Aturan 50-30-20', text: 'Usahakan 50% penghasilan untuk kebutuhan, 30% untuk keinginan, dan 20% untuk tabungan. Keluarga contoh ini menabung 16% — naikkan sedikit demi sedikit tiap bulan.' },
    { head: 'Belanja mingguan, bukan harian', text: 'Belanja pasar seminggu sekali dengan daftar belanja mengurangi jajan impulsif. Rata-rata belanja keluarga contoh: Rp 501.250 per minggu.' },
    { head: 'Pisahkan rekening tabungan', text: 'Pindahkan dana tabungan di hari gajian, sebelum sempat terpakai. Otomatis lebih mudah daripada mengandalkan sisa di akhir bulan.' },
  ],
};
