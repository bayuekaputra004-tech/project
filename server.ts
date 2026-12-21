import express, { type Request, type Response, type NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import type {
  Profile,
  Skill,
  Project,
  ProjectCategory,
  ContactResponse,
} from './src/types/portfolio.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_CATEGORIES: readonly ProjectCategory[] = [
  'Agri-Tech',
  'Sistem Web',
  'REST API',
  'Usaha & UMKM',
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function isSafeUrl(value: string): boolean {
  const trimmed = value.trim();
  if (trimmed === '') return true;
  if (trimmed.startsWith('/')) return !trimmed.startsWith('//');
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function parsePositiveId(raw: string): number | null {
  if (!/^\d+$/.test(raw)) return null;
  const num = Number.parseInt(raw, 10);
  if (!Number.isSafeInteger(num) || num <= 0) return null;
  return num;
}

function validateProjectPayload(body: unknown): {
  valid: boolean;
  data?: {
    judul: string;
    deskripsi: string;
    teknologi: string;
    kategori: ProjectCategory;
    tahun: string;
    peran: string;
    status: string;
    gambarUrl: string;
    tautan?: string;
  };
  errors?: Record<string, string>;
} {
  const errors: Record<string, string> = {};
  const payload = body && typeof body === 'object' ? (body as Record<string, unknown>) : {};

  const judul = typeof payload.judul === 'string' ? payload.judul.trim() : '';
  const deskripsi = typeof payload.deskripsi === 'string' ? payload.deskripsi.trim() : '';
  const teknologi = typeof payload.teknologi === 'string' ? payload.teknologi.trim() : '';
  const rawKategori = typeof payload.kategori === 'string' ? payload.kategori.trim() : 'Sistem Web';
  const tahun = typeof payload.tahun === 'string' && payload.tahun.trim() ? payload.tahun.trim().slice(0, 12) : '2026';
  const peran = typeof payload.peran === 'string' && payload.peran.trim() ? payload.peran.trim().slice(0, 80) : 'Pengembang Utama';
  const status = typeof payload.status === 'string' && payload.status.trim() ? payload.status.trim().slice(0, 40) : 'Aktif';
  const gambarUrl = typeof payload.gambarUrl === 'string' ? payload.gambarUrl.trim() : '';
  const tautan = typeof payload.tautan === 'string' ? payload.tautan.trim() : '';

  if (!judul) {
    errors.judul = 'Judul proyek wajib diisi.';
  } else if (judul.length > 120) {
    errors.judul = 'Judul proyek maksimal 120 karakter.';
  }

  if (!deskripsi) {
    errors.deskripsi = 'Deskripsi proyek wajib diisi.';
  } else if (deskripsi.length > 1000) {
    errors.deskripsi = 'Deskripsi proyek maksimal 1000 karakter.';
  }

  if (!teknologi) {
    errors.teknologi = 'Teknologi yang dipakai wajib diisi.';
  } else if (teknologi.length > 200) {
    errors.teknologi = 'Teknologi maksimal 200 karakter.';
  }

  const kategori: ProjectCategory = ALLOWED_CATEGORIES.includes(rawKategori as ProjectCategory)
    ? (rawKategori as ProjectCategory)
    : 'Sistem Web';

  if (gambarUrl && !isSafeUrl(gambarUrl)) {
    errors.gambarUrl = 'URL gambar hanya mendukung http, https, atau jalur lokal.';
  }

  if (tautan && !isSafeUrl(tautan)) {
    errors.tautan = 'Tautan proyek hanya mendukung http, https, atau jalur lokal.';
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    data: {
      judul,
      deskripsi,
      teknologi,
      kategori,
      tahun,
      peran,
      status,
      gambarUrl,
      ...(tautan ? { tautan } : {}),
    },
  };
}

// Data in-memory sesuai spesifikasi tugas (Profile, Skill, Project, ContactMessage)
const profileData: Profile = {
  nama: 'Bayu Eka Putra',
  nim: '202515015',
  programStudi: 'Teknologi Rekayasa Perangkat Lunak',
  institusi: 'Politeknik Kelapa Sawit Citra Widya Edukasi',
  semester: 'Semester 3',
  mataKuliah: 'Pemrograman Terapan',
  lokasi: 'Bekasi, Jawa Barat',
  fotoUrl: '/assets/aistudio/image_cf712a94.png',
  email: 'bayuekaputra004@gmail.com',
  telepon: '082260067190',
  whatsapp: '083193773209',
  githubUrl: 'https://github.com/bayuekaputra004-tech/project',
  deskripsiSingkat:
    'Anak ke-2 di keluarga, mahasiswa D4 Teknologi Rekayasa Perangkat Lunak di Politeknik Kelapa Sawit Citra Widya Edukasi sekaligus wirausahawan. Saat ini berfokus mengembangkan Mimi Joki, penjualan Mie Petir & produk digital, serta mengelola kebun kelapa sawit pribadi seluas 10 hektar.',
  catatanPribadi:
    'Selain dunia kuliah, teknologi, dan usaha, saya juga menulis buku dokumenter perjalanan hidup sendiri serta sesekali berkarya melalui penulisan novel.',
  fokusSaatIni: [
    'Owner Mimi Joki (layanan tugas akademik & skripsi)',
    'Kuliah D4 Teknologi Rekayasa Perangkat Lunak (TRPL)',
    'Penjualan Mie Petir & produk digital',
    'Pengelolaan kebun kelapa sawit pribadi (10 hektar)',
  ],
  taglineList: [
    'Owner Mimi Joki & Mahasiswa TRPL',
    'Pengembang Produk Digital & Penjualan Mie Petir',
    'Pengelola Kebun Sawit & Penulis Dokumenter',
  ],
  pendidikan: [
    {
      id: 1,
      institusi: 'Politeknik Kelapa Sawit Citra Widya Edukasi',
      jenjang: 'D4 Teknologi Rekayasa Perangkat Lunak',
      periode: 'Sedang Ditempuh',
      keterangan:
        'Mendalami arsitektur MVC, pengembangan RESTful API dengan Spring Boot, basis data relasional, serta rekayasa sistem perkebunan kelapa sawit.',
    },
    {
      id: 2,
      institusi: 'Politeknik Piksi Ganesha Bandung',
      jenjang: 'S1 Farmasi',
      periode: 'Perguruan Tinggi',
      keterangan:
        'Menempuh pendidikan tinggi bidang kefarmasian yang melatih ketelitian analisis, dokumentasi terstruktur, dan pemecahan masalah berbasis prosedur.',
    },
    {
      id: 3,
      institusi: 'SMK Abdurrab Pekanbaru',
      jenjang: 'Sekolah Menengah Kejuruan',
      periode: 'Pendidikan Menengah',
      keterangan:
        'Membangun fondasi keahlian vokasi, kepemimpinan sebagai Ketua OSIS 2 periode, serta prestasi karya tulis ilmiah dan video dokumenter.',
    },
    {
      id: 4,
      institusi: 'SMP Negeri 2 Kempas',
      jenjang: 'Sekolah Menengah Pertama',
      periode: 'Pendidikan Menengah Pertama',
      keterangan:
        'Aktif dalam kepemimpinan siswa dengan amanah sebagai Ketua OSIS selama 2 periode serta mempertahankan prestasi akademik.',
    },
    {
      id: 5,
      institusi: 'SDN 025 Harapan Jaya',
      jenjang: 'Sekolah Dasar',
      periode: 'Pendidikan Dasar',
      keterangan:
        'Pendidikan dasar yang membentuk dasar literasi, numerasi, dan pengalaman awal kepemimpinan sebagai ketua kelas serta juara kelas.',
    },
    {
      id: 6,
      institusi: 'PAUD Terpadu Pandan Wangi',
      jenjang: 'Taman Kanak-Kanak',
      periode: 'Pendidikan Anak Usia Dini',
      keterangan:
        'Tahap awal pendidikan untuk membangun karakter, kreativitas, dan kemampuan bersosialisasi.',
    },
  ],
  ekosistemUsaha: [
    {
      id: 1,
      nama: 'Radenmass Travel',
      peran: 'Pendiri',
      lokasi: 'Pekanbaru – Tembilahan',
      status: 'Pengalaman Usaha',
      bidang: 'Transportasi',
      deskripsi: 'Layanan travel dan transportasi penumpang antar kota rute Pekanbaru – Tembilahan.',
    },
    {
      id: 2,
      nama: 'Koperasi Simpan Pinjam Raden Mas',
      peran: 'Pendiri & Pengurus',
      lokasi: 'Pekanbaru & Kota Bekasi',
      status: 'Aktif',
      bidang: 'Keuangan & Koperasi',
      deskripsi:
        'Layanan simpan pinjam dana mahasiswa: pinjaman plafon Rp 100 ribu – Rp 10 juta (tenor 1–12 bulan, cair 1×24 jam) serta program Tabungan Raden Mas (TAMA, DEKA, TARA) bebas biaya admin.',
    },
    {
      id: 3,
      nama: 'Gebu Indonesia',
      peran: 'Founder',
      lokasi: 'Indonesia',
      status: 'Usaha',
      bidang: 'Penyaluran SDM',
      deskripsi: 'Platform penyedia tenaga kerja paruh waktu (part time) untuk mendukung kebutuhan operasional mitra usaha.',
    },
    {
      id: 4,
      nama: 'Mie Petir',
      peran: 'Founder',
      lokasi: 'Bekasi',
      status: 'Aktif',
      bidang: 'Kuliner',
      deskripsi:
        'Usaha kuliner mie pedas "Pedasnya Meledak!" di Bekasi dengan menu mie goreng pedas, telur ceplok, dan pelengkap sayuran segar.',
    },
    {
      id: 5,
      nama: 'Mimi Joki',
      peran: 'Founder & Owner',
      lokasi: 'Online',
      status: 'Aktif',
      bidang: 'Layanan Akademik',
      deskripsi:
        'Jasa akademik & skripsi (BAB 1–6), olah data statistik SPSS, slide PPT presentasi, formatting dokumen & sitasi Mendeley/Zotero, serta tugas kuliah harian.',
      tautan: 'https://mimijoki-2zzapeyz.manus.space/',
    },
    {
      id: 6,
      nama: 'Perkebunan Kelapa Sawit Pribadi (10 Hektar)',
      peran: 'Pemilik & Pengelola',
      lokasi: 'Lahan Pribadi',
      status: 'Belum Menghasilkan',
      bidang: 'Agrikultur',
      deskripsi: 'Mengelola secara mandiri lahan kebun kelapa sawit seluas 10 hektar yang saat ini berada pada tahap pengembangan dan belum menghasilkan.',
    },
    {
      id: 7,
      nama: 'Petir Store & Produk Digital',
      peran: 'Founder & Owner',
      lokasi: 'Online',
      status: 'Aktif',
      bidang: 'Produk Digital',
      deskripsi:
        'Penjualan produk digital meliputi paket langganan produktivitas AI (penyimpanan 5 TB) serta layanan kebutuhan media sosial (TikTok, Instagram, Facebook) dengan pembayaran QRIS.',
    },
    {
      id: 8,
      nama: 'UMKM Mas Bay (Kios Mas Bay)',
      peran: 'Founder & Owner',
      lokasi: 'Operasional Langsung',
      status: 'Aktif',
      bidang: 'Retail, Kuliner & Jasa',
      deskripsi:
        'Menyediakan kebutuhan harian (kopi cup, Pop Mie, Surya batangan, obat umum), produk makanan (kurma kemasan & rice bowl), serta layanan Agen BRILink, top up e-wallet, dan e-money/Flazz.',
    },
  ],
  pengalamanKerja: [
    {
      id: 1,
      posisi: 'Asisten Kebun',
      instansi: 'PT INECDA',
      lokasi: 'Indragiri Hulu',
      bidang: 'Perkebunan Kelapa Sawit',
      deskripsi: 'Terlibat dalam pengelolaan serta pengawasan kegiatan operasional perkebunan kelapa sawit di lapangan.',
    },
    {
      id: 2,
      posisi: 'Supervisor',
      instansi: 'PT Pertamina (Anak Cabang PT Asta Delapan Windu)',
      lokasi: 'Operasional Cabang',
      bidang: 'Pengawasan & Operasional',
      deskripsi: 'Mengawasi jalannya operasional harian, koordinasi tim kerja, serta pencapaian standar prosedur perusahaan.',
      gambarList: [
        {
          src: '/assets/aistudio/pertamina_tim.png',
          alt: 'Dokumentasi kebersamaan tim operasional PT Pertamina (PT Asta Delapan Windu)',
        },
        {
          src: '/assets/aistudio/pertamina_selfie.png',
          alt: 'Potret Bayu Eka Putra mengenakan seragam kerja merah PT Pertamina',
        },
      ],
    },
    {
      id: 3,
      posisi: 'Kepala OTC',
      instansi: 'Klinik dan Apotek dr. Misbah Durian',
      lokasi: 'Pekanbaru',
      bidang: 'Farmasi & Kesehatan',
      deskripsi: 'Memimpin pengelolaan bagian obat bebas (Over-the-Counter), ketersediaan stok, dan kualitas pelayanan pelanggan.',
      gambarList: [
        {
          src: '/assets/aistudio/klinik_misbah_tim.png',
          alt: 'Dokumentasi operasional tim di Klinik dan Apotek dr. Misbah Durian Pekanbaru',
        },
        {
          src: '/assets/aistudio/image_9c9baa6e.png',
          alt: 'Potret Bayu Eka Putra bertugas dengan kartu identitas di Apotek dr. Misbah Durian Pekanbaru',
        },
      ],
    },
    {
      id: 4,
      posisi: 'Petugas Farmasi',
      instansi: 'RSUD Arifin Achmad',
      lokasi: 'Pekanbaru',
      bidang: 'Farmasi & Kesehatan',
      deskripsi: 'Menjalankan pelayanan kefarmasian rumah sakit sesuai standar ketelitian, dokumentasi, dan keselamatan pasien.',
      gambarList: [
        {
          src: '/assets/aistudio/rsud_selfie.png',
          alt: 'Potret Bayu Eka Putra bertugas dengan seragam medis di RSUD Arifin Achmad Pekanbaru',
        },
        {
          src: '/assets/aistudio/rsud_tim.png',
          alt: 'Dokumentasi bersama rekan kerja di ruang farmasi RSUD Arifin Achmad Pekanbaru',
        },
        {
          src: '/assets/aistudio/rsud_kotak_obat.png',
          alt: 'Penataan kotak obat emergensi, ampul, dan alat medis di RSUD Arifin Achmad',
        },
        {
          src: '/assets/aistudio/rsud_infus.png',
          alt: 'Persiapan cairan infus 500 mL dan perlengkapan steril di instalasi farmasi RSUD Arifin Achmad',
        },
      ],
    },
    {
      id: 5,
      posisi: 'Sales',
      instansi: 'PT Siantar Top',
      lokasi: 'Pekanbaru',
      bidang: 'Pemasaran & Distribusi',
      deskripsi: 'Mengelola aktivitas penjualan, kunjungan mitra toko, serta perluasan distribusi produk di wilayah Pekanbaru.',
    },
    {
      id: 6,
      posisi: 'Satpam',
      instansi: 'Perumahan Delima',
      lokasi: 'Pekanbaru',
      bidang: 'Keamanan',
      deskripsi: 'Menjaga keamanan, ketertiban, serta kenyamanan lingkungan perumahan dan tamu yang keluar masuk.',
      gambarList: [
        {
          src: '/assets/aistudio/satpam_pekanbaru.png',
          alt: 'Potret Bayu Eka Putra mengenakan seragam dinas Satpam',
        },
      ],
    },
    {
      id: 7,
      posisi: 'Driver',
      instansi: 'Maxim',
      lokasi: 'Pekanbaru',
      bidang: 'Transportasi Online',
      deskripsi: 'Memberikan layanan transportasi dan pengantaran dengan mengutamakan ketepatan waktu serta pelayanan ramah.',
      gambarList: [
        {
          src: '/assets/aistudio/driver_maxim_pekanbaru.png',
          alt: 'Dokumentasi kegiatan sebagai Driver Maxim Pekanbaru (Maret 2024)',
        },
      ],
    },
  ],
  prestasi: [
    {
      id: 1,
      judul: 'Juara 1 Lomba Karya Tulis Ilmiah',
      tingkat: 'Tingkat se-Sumatra',
      bidang: 'Sains & Inovasi',
      deskripsi: 'Meraih juara pertama melalui inovasi formulasi krim anti jerawat berbahan dasar limbah kulit durian.',
    },
    {
      id: 2,
      judul: 'Juara 1 Lomba Video Dokumenter',
      tingkat: 'Tingkat se-Sumatra',
      bidang: 'Media & Kreatif',
      deskripsi: 'Memenangkan kompetisi video dokumenter se-Sumatra dalam rangkaian acara Milad SMK Abdurrab Pekanbaru.',
    },
    {
      id: 3,
      judul: 'Juara O2SN Cabang Laga Silat',
      tingkat: 'Indragiri Hilir',
      bidang: 'Olahraga Bela Diri',
      deskripsi: 'Meraih juara pada ajang Olimpiade Olahraga Siswa Nasional (O2SN) Kabupaten Indragiri Hilir cabang laga silat.',
    },
    {
      id: 4,
      judul: 'Juara Kelas Berkelanjutan',
      tingkat: 'SD hingga SMK',
      bidang: 'Akademik',
      deskripsi: 'Konsisten meraih peringkat juara kelas sejak jenjang sekolah dasar hingga sekolah menengah kejuruan.',
    },
  ],
  organisasi: [
    {
      id: 1,
      peran: 'Ketua Kelas',
      organisasi: 'Lintas Jenjang Pendidikan',
      periode: 'SD – Saat Ini',
      deskripsi: 'Dipercaya mengemban amanah kepemimpinan dan koordinasi kelas secara berkelanjutan sejak SD hingga perkuliahan.',
    },
    {
      id: 2,
      peran: 'Ketua OSIS',
      organisasi: 'SMK Abdurrab Pekanbaru',
      periode: '2 Periode',
      deskripsi: 'Memimpin kepengurusan organisasi siswa intra sekolah selama dua periode berturut-turut.',
      gambarList: [
        {
          src: '/assets/aistudio/image_a196684f.png',
          alt: 'Dokumentasi kepengurusan OSIS SMK Abdurrab Pekanbaru',
        },
      ],
    },
    {
      id: 3,
      peran: 'Ketua OSIS',
      organisasi: 'SMP Negeri 2 Kempas',
      periode: '2 Periode',
      deskripsi: 'Menggerakkan program kesiswaan dan menjadi perwakilan utama siswa selama dua periode kepemimpinan.',
    },
    {
      id: 4,
      peran: 'Ketua Pemuda',
      organisasi: 'Desa Harapan Jaya',
      periode: '1 Periode',
      deskripsi: 'Mengkoordinasikan kegiatan kepemudaan, sosial, dan kemasyarakatan di tingkat desa selama satu periode.',
    },
  ],
  tautanSosial: [
    { label: 'GitHub', url: 'https://github.com/bayuekaputra004-tech/project', handle: '@bayuekaputra004-tech' },
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/bayu-eka-putra-64623633b', handle: 'in/bayu-eka-putra-64623633b' },
    { label: 'Instagram', url: 'https://www.instagram.com/radenmas_bayu_diningrath_', handle: '@radenmas_bayu_diningrath_' },
    { label: 'Mimi Joki', url: 'https://mimijoki-2zzapeyz.manus.space/', handle: 'mimijoki-2zzapeyz.manus.space' },
    { label: 'Email', url: 'mailto:bayuekaputra004@gmail.com', handle: 'bayuekaputra004@gmail.com' },
    { label: 'Telepon', url: 'tel:082260067190', handle: '082260067190' },
    { label: 'WhatsApp', url: 'https://wa.me/6283193773209', handle: '083193773209' },
  ],
};

const skillsData: Skill[] = [
  {
    id: 1,
    nama: 'Java & Spring Boot',
    kategori: 'Backend',
    tingkat: 88,
    keterangan: 'Pembuatan controller MVC, RESTful API, validasi request, dan struktur service berlapis.',
  },
  {
    id: 2,
    nama: 'HTML, CSS & Responsive UI',
    kategori: 'Frontend',
    tingkat: 92,
    keterangan: 'Penyusunan antarmuka portofolio dan dashboard yang rapi, ringan, serta nyaman di perangkat seluler.',
  },
  {
    id: 3,
    nama: 'RESTful API & Pengujian HTTPie',
    kategori: 'API & Pengujian',
    tingkat: 86,
    keterangan: 'Perancangan operasi CRUD (GET, POST, PUT, DELETE) dan dokumentasi pengujian endpoint dengan status HTTP tepat.',
  },
  {
    id: 4,
    nama: 'Basis Data SQL & Pemodelan Data',
    kategori: 'Database',
    tingkat: 82,
    keterangan: 'Perancangan tabel terstruktur, relasi entitas, serta pengolahan kueri untuk MySQL dan H2.',
  },
  {
    id: 5,
    nama: 'TypeScript & React',
    kategori: 'Frontend',
    tingkat: 80,
    keterangan: 'Pengembangan antarmuka interaktif berbasis komponen dengan integrasi data JSON dari REST API.',
  },
  {
    id: 6,
    nama: 'Git & Manajemen Ekosistem Usaha',
    kategori: 'Kolaborasi & Bisnis',
    tingkat: 85,
    keterangan: 'Alur kerja repositori GitHub, dokumentasi README, serta pemetaan katalog produk dan operasional UMKM.',
  },
];

let nextProjectId = 5;
const projectsData: Project[] = [
  {
    id: 1,
    judul: 'SIGAP CWE — Sistem Pengelolaan & Pengambilan Seragam',
    deskripsi:
      'Sistem pengelolaan dan pengambilan seragam di Politeknik Kelapa Sawit Citra Widya Edukasi. Dikelola secara aktif pada repositori GitHub sigap-cwe dan terus dikembangkan untuk mendukung pencatatan serta distribusi seragam yang tertib.',
    teknologi: 'GitHub Repository, Web Development, REST API',
    kategori: 'Sistem Web',
    tahun: '2026',
    peran: 'Pengembang Utama',
    status: 'Dalam Pengembangan',
    gambarUrl: '/assets/aistudio/image_ba915065.png',
    tautan: 'https://github.com/bayuekaputra004-tech/sigap-cwe',
  },
  {
    id: 2,
    judul: 'Mimi Joki',
    deskripsi:
      'Platform dan repositori resmi jasa akademik & skripsi Mimi Joki. Melayani paket skripsi (BAB 1–6), olah data SPSS, desain slide PPT, layouting & sitasi Mendeley/Zotero, serta tugas kuliah harian. Terhubung dengan website aktif mimijoki-2zzapeyz.manus.space dan kontak WA 0822-1169-7190.',
    teknologi: 'GitHub Repository, Web Platform, Layanan Digital',
    kategori: 'Usaha & UMKM',
    tahun: '2026',
    peran: 'Founder & Owner',
    status: 'Dalam Pengembangan',
    gambarUrl: '/assets/aistudio/image_157e20e4.png',
    tautan: 'https://github.com/bayuekaputra004-tech/mimi-joki',
  },
  {
    id: 3,
    judul: 'Project — Repositori Utama & Ekosistem Digital',
    deskripsi:
      'Repositori utama ekosistem Radenmas Korporation untuk kumpulan pengembangan proyek web, eksperimen kode, serta materi portofolio dan produk digital. Dikelola terbuka di GitHub dan terus disempurnakan secara bertahap.',
    teknologi: 'GitHub Repository, Spring Boot, Web UI',
    kategori: 'Sistem Web',
    tahun: '2026',
    peran: 'Pengembang Utama',
    status: 'Dalam Pengembangan',
    gambarUrl: '/assets/aistudio/image_1f55fcf2.png',
    tautan: 'https://github.com/bayuekaputra004-tech/project',
  },
  {
    id: 4,
    judul: 'REST API Portofolio & Pengujian HTTPie',
    deskripsi:
      'Layanan RESTful API portofolio untuk mengelola profil, daftar keahlian, CRUD proyek (GET, POST, PUT, DELETE), dan validasi formulir kontak lengkap dengan respons kode status 200, 201, 204, 400, dan 404.',
    teknologi: 'Spring Boot, @RestController, Express, HTTPie',
    kategori: 'REST API',
    tahun: '2026',
    peran: 'Backend Developer',
    status: 'Dalam Pengembangan',
    gambarUrl: '',
    tautan: 'https://github.com/bayuekaputra004-tech/project',
  },
];

interface StoredContactMessage {
  id: number;
  nama: string;
  email: string;
  pesan: string;
  waktu: string;
}

let nextContactId = 1;
const contactMessages: StoredContactMessage[] = [];

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '100kb' }));

  // Handle malformed JSON body cleanly with 400
  app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (err instanceof SyntaxError && 'status' in err && (err as { status?: number }).status === 400) {
      res.status(400).json({
        status: 400,
        error: 'Bad Request',
        pesan: 'Format JSON tidak valid. Periksa kembali isi body permintaan Anda.',
      });
      return;
    }
    next(err);
  });

  // GET /api/profile
  app.get('/api/profile', (_req: Request, res: Response) => {
    res.status(200).json(profileData);
  });

  // GET /api/skills
  app.get('/api/skills', (_req: Request, res: Response) => {
    res.status(200).json(skillsData);
  });

  // GET /api/projects (optional ?kategori= query filter matching Spring @RequestParam pattern)
  app.get('/api/projects', (req: Request, res: Response) => {
    const rawKategori = typeof req.query.kategori === 'string' ? req.query.kategori.trim() : '';
    if (rawKategori && rawKategori.toLowerCase() !== 'semua') {
      const filtered = projectsData.filter(
        (item) => item.kategori.toLowerCase() === rawKategori.toLowerCase()
      );
      res.status(200).json(filtered);
      return;
    }
    res.status(200).json(projectsData);
  });

  // GET /api/projects/:id
  app.get('/api/projects/:id', (req: Request, res: Response) => {
    const id = parsePositiveId(String(req.params.id ?? ''));
    if (id === null) {
      res.status(404).json({
        status: 404,
        error: 'Not Found',
        pesan: `Proyek dengan id "${String(req.params.id ?? '')}" tidak ditemukan.`,
      });
      return;
    }

    const project = projectsData.find((item) => item.id === id);
    if (!project) {
      res.status(404).json({
        status: 404,
        error: 'Not Found',
        pesan: `Proyek dengan id ${id} tidak ditemukan.`,
      });
      return;
    }

    res.status(200).json(project);
  });

  // POST /api/projects
  app.post('/api/projects', (req: Request, res: Response) => {
    const result = validateProjectPayload(req.body);
    if (!result.valid || !result.data) {
      res.status(400).json({
        status: 400,
        error: 'Bad Request',
        pesan: 'Validasi proyek gagal. Lengkapi kolom wajib terlebih dahulu.',
        detail: result.errors,
      });
      return;
    }

    const created: Project = {
      id: nextProjectId++,
      ...result.data,
    };
    projectsData.push(created);

    res.status(201).json(created);
  });

  // PUT /api/projects/:id
  app.put('/api/projects/:id', (req: Request, res: Response) => {
    const id = parsePositiveId(String(req.params.id ?? ''));
    if (id === null) {
      res.status(404).json({
        status: 404,
        error: 'Not Found',
        pesan: `Proyek dengan id "${String(req.params.id ?? '')}" tidak ditemukan.`,
      });
      return;
    }

    const index = projectsData.findIndex((item) => item.id === id);
    if (index === -1) {
      res.status(404).json({
        status: 404,
        error: 'Not Found',
        pesan: `Proyek dengan id ${id} tidak ditemukan.`,
      });
      return;
    }

    const result = validateProjectPayload(req.body);
    if (!result.valid || !result.data) {
      res.status(400).json({
        status: 400,
        error: 'Bad Request',
        pesan: 'Validasi pembaruan proyek gagal.',
        detail: result.errors,
      });
      return;
    }

    const existing = projectsData[index];
    const updated: Project = {
      id: existing.id,
      judul: result.data.judul,
      deskripsi: result.data.deskripsi,
      teknologi: result.data.teknologi,
      kategori: result.data.kategori || existing.kategori,
      tahun: result.data.tahun || existing.tahun,
      peran: result.data.peran || existing.peran,
      status: result.data.status || existing.status,
      gambarUrl: result.data.gambarUrl || existing.gambarUrl,
      tautan: result.data.tautan ?? existing.tautan,
    };
    projectsData[index] = updated;

    res.status(200).json(updated);
  });

  // DELETE /api/projects/:id
  app.delete('/api/projects/:id', (req: Request, res: Response) => {
    const id = parsePositiveId(String(req.params.id ?? ''));
    if (id === null) {
      res.status(404).json({
        status: 404,
        error: 'Not Found',
        pesan: `Proyek dengan id "${String(req.params.id ?? '')}" tidak ditemukan.`,
      });
      return;
    }

    const index = projectsData.findIndex((item) => item.id === id);
    if (index === -1) {
      res.status(404).json({
        status: 404,
        error: 'Not Found',
        pesan: `Proyek dengan id ${id} tidak ditemukan.`,
      });
      return;
    }

    projectsData.splice(index, 1);
    res.status(204).send();
  });

  // POST /api/contact (public submission; messages are stored privately in memory)
  app.post('/api/contact', (req: Request, res: Response) => {
    const payload = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const nama = typeof payload.nama === 'string' ? payload.nama.trim() : '';
    const email = typeof payload.email === 'string' ? payload.email.trim() : '';
    const pesan = typeof payload.pesan === 'string' ? payload.pesan.trim() : '';

    const errors: Record<string, string> = {};
    if (!nama) {
      errors.nama = 'Nama wajib diisi.';
    } else if (nama.length > 100) {
      errors.nama = 'Nama maksimal 100 karakter.';
    }

    if (!email) {
      errors.email = 'Email wajib diisi.';
    } else if (!EMAIL_PATTERN.test(email) || email.length > 150) {
      errors.email = 'Format alamat email tidak valid.';
    }

    if (!pesan) {
      errors.pesan = 'Pesan wajib diisi.';
    } else if (pesan.length > 2000) {
      errors.pesan = 'Pesan maksimal 2000 karakter.';
    }

    if (Object.keys(errors).length > 0) {
      res.status(400).json({
        status: 400,
        error: 'Bad Request',
        pesan: 'Validasi formulir kontak gagal. Periksa kembali isian Anda.',
        detail: errors,
      });
      return;
    }

    const waktu = new Date().toISOString();
    const record: StoredContactMessage = {
      id: nextContactId++,
      nama,
      email,
      pesan,
      waktu,
    };
    contactMessages.push(record);

    const responseBody: ContactResponse = {
      id: record.id,
      nama: record.nama,
      status: 'Terkirim',
      pesanDiterima: 'Terima kasih, pesan Anda telah diterima oleh sistem.',
      waktu: record.waktu,
    };

    res.status(201).json(responseBody);
  });

  // Fallback 404 for unknown /api routes
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({
      status: 404,
      error: 'Not Found',
      pesan: 'Endpoint API tidak ditemukan.',
    });
  });

  // Serve formatted assignment PDF explicitly (inline preview or ?download=1 attachment)
  const pdfFilename = '202515015_BayuEkaPutra_PortofolioSpringBoot.pdf';
  app.get(`/${pdfFilename}`, (req: Request, res: Response) => {
    const publicPdf = path.resolve(__dirname, 'public', pdfFilename);
    const distPdf = path.resolve(__dirname, 'dist', pdfFilename);
    const targetPdf = fs.existsSync(publicPdf) ? publicPdf : distPdf;
    if (!fs.existsSync(targetPdf)) {
      res.status(404).send('Berkas PDF tidak ditemukan.');
      return;
    }
    const isDownload = req.query.download === '1';
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `${isDownload ? 'attachment' : 'inline'}; filename="${pdfFilename}"`
    );
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(targetPdf);
  });

  // Mount Vite middleware in dev, or static dist in production
  const isProduction = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(__dirname, 'dist');
  let viteMounted = false;

  if (!isProduction) {
    try {
      const { createServer: createViteServer } = await import('vite');
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: 'spa',
      });
      app.use(vite.middlewares);
      viteMounted = true;
    } catch (err) {
      if (!fs.existsSync(distDir)) {
        throw err;
      }
      console.warn('Vite tidak tersedia, menyajikan berkas produksi dari dist/.');
    }
  }

  if (!viteMounted && fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const PORT = Number.parseInt(process.env.PORT ?? '3000', 10) || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server portofolio berjalan pada http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Gagal menjalankan server:', err);
  process.exit(1);
});
