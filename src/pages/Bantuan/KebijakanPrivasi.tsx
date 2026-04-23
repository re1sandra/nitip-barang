import React from 'react';
import { Shield, Eye, Database, Users } from 'lucide-react';

const KebijakanPrivasi = () => {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="container-custom section-padding">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center">
              <Shield className="w-7 h-7 text-primary-foreground" />
            </div>
            <h1 className="text-3xl font-bold">Kebijakan Privasi</h1>
          </div>
          
          <p className="text-lg text-foreground/80 mb-8">
            Kebijakan Privasi NitipBarang menjelaskan bagaimana kami mengumpulkan, menggunakan, dan melindungi informasi pribadi Anda saat menggunakan platform kami.
          </p>
          
          <div className="bg-card p-6 rounded-xl border border-border mb-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Eye className="w-5 h-5 text-primary" />
              1. Informasi yang Kami Kumpulkan
            </h2>
            <p className="text-foreground/80 mb-3">
              Kami mengumpulkan berbagai jenis informasi untuk menyediakan dan meningkatkan layanan kami:
            </p>
            <ul className="list-disc list-inside text-foreground/80 space-y-1">
              <li><strong>Informasi Pribadi:</strong> Nama, email, nomor telepon, alamat fisik, dan informasi identifikasi lainnya yang Anda berikan saat mendaftar akun.</li>
              <li><strong>Informasi Profil:</strong> Foto profil, deskripsi diri, dan informasi lain yang Anda tambahkan ke profil Anda.</li>
              <li><strong>Informasi Perjalanan:</strong> Rencana perjalanan, jadwal, dan rute yang Anda berikan sebagai traveler.</li>
              <li><strong>Informasi Pengiriman:</strong> Detail barang yang dikirim, tujuan, dan informasi terkait pengiriman.</li>
              <li><strong>Informasi Pembayaran:</strong> Informasi pembayaran yang diperlukan untuk memproses transaksi.</li>
              <li><strong>Informasi Penggunaan:</strong> Bagaimana Anda berinteraksi dengan platform kami, termasuk log, alamat IP, dan informasi perangkat.</li>
            </ul>
          </div>
          
          <div className="bg-card p-6 rounded-xl border border-border mb-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Database className="w-5 h-5 text-primary" />
              2. Cara Kami Menggunakan Informasi Anda
            </h2>
            <p className="text-foreground/80 mb-3">
              Kami menggunakan informasi yang kami kumpulkan untuk:
            </p>
            <ul className="list-disc list-inside text-foreground/80 space-y-1">
              <li>Menyediakan, mengoperasikan, dan memelihara platform NitipBarang</li>
              <li>Memproses dan menyelesaikan transaksi pengiriman</li>
              <li>Menghubungkan pengirim dengan traveler yang sesuai</li>
              <li>Memberikan dukungan pelanggan dan menangani pertanyaan</li>
              <li>Mengirimkan pemberitahuan, pembaruan, dan informasi terkait layanan</li>
              <li>Meningkatkan dan mengembangkan layanan kami</li>
              <li>Memantau penggunaan platform dan menganalisis tren</li>
              <li>Mendeteksi dan mencegah penipuan atau aktivitas ilegal lainnya</li>
              <li>Mematuhi kewajiban hukum dan peraturan yang berlaku</li>
            </ul>
          </div>
          
          <div className="bg-card p-6 rounded-xl border border-border mb-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" />
              3. Berbagi Informasi
            </h2>
            <p className="text-foreground/80 mb-3">
              Kami tidak menjual, menyewakan, atau memperdagangkan informasi pribadi Anda kepada pihak ketiga. Kami hanya berbagi informasi Anda dalam situasi berikut:
            </p>
            <ul className="list-disc list-inside text-foreground/80 space-y-1">
              <li><strong>Dengan Pengguna Lain:</strong> Informasi yang diperlukan untuk menyelesaikan transaksi, seperti nama, foto profil, dan informasi kontak dasar, akan dibagikan antara pengirim dan traveler yang terlibat dalam transaksi.</li>
              <li><strong>Dengan Mitra Bisnis:</strong> Kami mungkin berbagi informasi dengan mitra bisnis kami yang membantu menyediakan layanan, seperti mitra pos dan penyedia layanan pembayaran.</li>
              <li><strong>Untuk Kepatuhan Hukum:</strong> Kami mungkin mengungkapkan informasi Anda jika diwajibkan oleh hukum atau jika kami secara baik faith percaya bahwa pengungkapan tersebut diperlukan untuk mematuhi proses hukum.</li>
              <li><strong>Untuk Perlindungan Hak:</strong> Kami mungkin mengungkapkan informasi untuk melindungi hak, properti, atau keselamatan NitipBarang, pengguna kami, atau masyarakat umum.</li>
              <li><strong>Dalam Kasus Transaksi Bisnis:</strong> Jika NitipBarang terlibat dalam merger, akuisisi, atau penjualan aset, informasi pengguna mungkin termasuk dalam aset yang ditransfer.</li>
            </ul>
          </div>
          
          <div className="bg-card p-6 rounded-xl border border-border mb-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" />
              4. Keamanan Informasi
            </h2>
            <p className="text-foreground/80 mb-3">
              Kami mengambil langkah-langkah keamanan yang wajar untuk melindungi informasi pribadi Anda dari akses tidak sah, penggunaan, atau perubahan. Langkah-langkah ini termasuk:
            </p>
            <ul className="list-disc list-inside text-foreground/80 space-y-1">
              <li>Enkripsi data saat transmisi dan penyimpanan</li>
              <li>Pembatasan akses ke informasi pribadi hanya kepada karyawan yang membutuhkukan untuk menyediakan layanan</li>
              <li>Audit keamanan reguler untuk mengidentifikasi dan mengatasi kerentanan</li>
              <li>Pemantauan aktivitas yang mencurigakan atau tidak sah</li>
            </ul>
            <p className="text-foreground/80 mt-3">
              Namun, harap dicatat bahwa tidak ada metode transmisi melalui internet atau metode penyimpanan elektronik yang 100% aman. Meskipun kami berusaha untuk menggunakan cara yang dapat diterima secara komersial untuk melindungi informasi pribadi Anda, kami tidak dapat menjamin keamanan absolutnya.
            </p>
          </div>
          
          <div className="bg-card p-6 rounded-xl border border-border mb-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Users className="w-5 h-5 text-primary" />
              5. Hak Privasi Anda
            </h2>
            <p className="text-foreground/80 mb-3">
              Anda memiliki hak berikut terkait informasi pribadi Anda:
            </p>
            <ul className="list-disc list-inside text-foreground/80 space-y-1">
              <li><strong>Akses:</strong> Anda berhak mengakses informasi pribadi yang kami simpan tentang Anda.</li>
              <li><strong>Koreksi:</strong> Anda berhak memperbarui atau mengoreksi informasi pribadi yang tidak akurat.</li>
              <li><strong>Penghapusan:</strong> Anda berhak meminta penghapusan informasi pribadi Anda, dengan pengecualian tertentu sesuai hukum yang berlaku.</li>
              <li><strong>Pembatasan:</strong> Anda berhak membatasi pemrosesan informasi pribadi Anda dalam keadaan tertentu.</li>
              <li><strong>Portabilitas:</strong> Anda berhak menerima informasi pribadi Anda dalam format terstruktur dan umum digunakan.</li>
              <li><strong>Keberatan:</strong> Anda berhak menolak pemrosesan informasi pribadi Anda dalam keadaan tertentu.</li>
            </ul>
          </div>
          
          <div className="bg-card p-6 rounded-xl border border-border mb-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Database className="w-5 h-5 text-primary" />
              6. Retensi Data
            </h2>
            <p className="text-foreground/80">
              Kami akan menyimpan informasi pribadi Anda selama diperlukan untuk memenuhi tujuan pengumpulan, termasuk untuk memenuhi kewajiban hukum, perpajakan, atau akuntansi. Kriteria yang kami gunakan untuk menentukan periode retensi yang sesuai meliputi:
            </p>
            <ul className="list-disc list-inside text-foreground/80 space-y-1 mt-3">
              <li>Lama hubungan kami dengan Anda dan penyediaan layanan</li>
              <li>Apakah ada kewajiban hukum untuk menyimpan data</li>
              <li>Batas waktu presklusi yang berlaku</li>
              <li>Rekomendasi regulasi atau panduan industri</li>
            </ul>
          </div>
          
          <div className="bg-card p-6 rounded-xl border border-border mb-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Eye className="w-5 h-5 text-primary" />
              7. Privasi Anak
            </h2>
            <p className="text-foreground/80">
              Layanan NitipBarang tidak ditujukan untuk anak di bawah usia 18 tahun. Kami tidak secara sadar mengumpulkan informasi pribadi dari anak di bawah usia 18 tahun. Jika Anda adalah orang tua atau wali dan Anda mengetahui bahwa anak Anda telah memberikan informasi pribadi kepada kami, silakan hubungi kami agar kami dapat menghapus informasi tersebut dari sistem kami.
            </p>
          </div>
          
          <div className="bg-card p-6 rounded-xl border border-border mb-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" />
              8. Perubahan Kebijakan Privasi
            </h2>
            <p className="text-foreground/80">
              Kami mungkin memperbarui kebijakan privasi ini dari waktu ke waktu untuk mencerminkan perubahan dalam praktik kami atau karena alasan operasional, hukum, atau peraturan lainnya. Kami akan memberitahu Anda tentang perubahan material dengan memposting kebijakan privasi yang diperbarui di platform kami dan mengirimkan pemberitahuan melalui email atau cara lain yang sesuai.
            </p>
          </div>
          
          <div className="bg-card p-6 rounded-xl border border-border">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Users className="w-5 h-5 text-primary" />
              9. Hubungi Kami
            </h2>
            <p className="text-foreground/80 mb-3">
              Jika Anda memiliki pertanyaan tentang kebijakan privasi ini atau praktik privasi kami, silakan hubungi kami melalui:
            </p>
            <p className="text-foreground/80">
              Email: privacy@nitipbarang.id<br />
              Telepon: +62 812 3456 7890<br />
              Alamat: Jl. Sudirman No. 123, Jakarta Pusat, Indonesia
            </p>
          </div>
          
          <div className="mt-8 text-center text-sm text-foreground/60">
            <p>Terakhir diperbarui: 1 Januari 2026</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default KebijakanPrivasi;