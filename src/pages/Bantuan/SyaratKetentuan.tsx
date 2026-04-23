import React from 'react';
import { FileText, Shield, Users, AlertCircle } from 'lucide-react';

const SyaratKetentuan = () => {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="container-custom section-padding">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center">
              <FileText className="w-7 h-7 text-primary-foreground" />
            </div>
            <h1 className="text-3xl font-bold">Syarat & Ketentuan</h1>
          </div>
          
          <p className="text-lg text-foreground/80 mb-8">
            Selamat datang di NitipBarang. Dengan menggunakan platform kami, Anda setuju untuk mematuhi syarat dan ketentuan yang tercantum di bawah ini.
          </p>
          
          <div className="bg-card p-6 rounded-xl border border-border mb-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" />
              1. Penerimaan Syarat dan Ketentuan
            </h2>
            <p className="text-foreground/80 mb-3">
              Dengan mengakses atau menggunakan situs web dan layanan NitipBarang, Anda menyatakan bahwa Anda telah membaca, memahami, dan setuju untuk terikat oleh syarat dan ketentuan ini. Jika Anda tidak setuju dengan syarat dan ketentuan ini, Anda tidak boleh menggunakan layanan kami.
            </p>
            <p className="text-foreground/80">
              NitipBarang berhak mengubah syarat dan ketentuan ini dari waktu ke waktu tanpa pemberitahuan sebelumnya. Penggunaan berkelanjutan Anda atas layanan kami setelah perubahan tersebut merupakan penerimaan Anda terhadap syarat dan ketentuan yang diperbarui.
            </p>
          </div>
          
          <div className="bg-card p-6 rounded-xl border border-border mb-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Users className="w-5 h-5 text-primary" />
              2. Pendaftaran Akun
            </h2>
            <p className="text-foreground/80 mb-3">
              Untuk menggunakan layanan NitipBarang, Anda harus mendaftar akun dengan memberikan informasi yang akurat, lengkap, dan terkini. Anda bertanggung jawab untuk menjaga kerahasiaan kata sandi akun Anda dan untuk semua aktivitas yang terjadi di bawah akun Anda.
            </p>
            <p className="text-foreground/80">
              Anda harus berusia minimal 18 tahun atau telah mencapai usia dewasa sesuai hukum yang berlaku di yurisdiksi Anda untuk mendaftar akun. NitipBarang berhak menolak pendaftaran akun atau membatalkan akun yang sudah ada atas kebijakan sendiri.
            </p>
          </div>
          
          <div className="bg-card p-6 rounded-xl border border-border mb-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary" />
              3. Layanan NitipBarang
            </h2>
            <p className="text-foreground/80 mb-3">
              NitipBarang menyediakan platform yang menghubungkan pengirim barang dengan traveler yang bersedia membawa barang ke tujuan tertentu. NitipBarang bertindak sebagai perantara dan tidak bertanggung jawab atas barang yang dikirim atau tindakan traveler dan pengirim.
            </p>
            <p className="text-foreground/80">
              Pengguna bertanggung jawab untuk memastikan bahwa barang yang dikirim tidak melanggar hukum atau peraturan yang berlaku. NitipBarang berhak menghapus atau menolak permintaan pengiriman yang diduga melanggar hukum atau syarat dan ketentuan kami.
            </p>
          </div>
          
          <div className="bg-card p-6 rounded-xl border border-border mb-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-primary" />
              4. Barang yang Dilarang
            </h2>
            <p className="text-foreground/80 mb-3">
              Pengguna tidak diperbolehkan mengirim barang-barang berikut melalui platform NitipBarang:
            </p>
            <ul className="list-disc list-inside text-foreground/80 space-y-1">
              <li>Barang ilegal atau terlarang</li>
              <li>Narkotika, obat-obatan terlarang, dan zat adiktif lainnya</li>
              <li>Senjata api, amunisi, dan bahan peledak</li>
              <li>Bahan berbahaya atau beracun</li>
              <li>Hewan hidup</li>
              <li>Makanan basah atau mudah rusak</li>
              <li>Barang dengan nilai melebihi batas yang ditentukan</li>
              <li>Barang lainnya yang melanggar hukum atau peraturan yang berlaku</li>
            </ul>
          </div>
          
          <div className="bg-card p-6 rounded-xl border border-border mb-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" />
              5. Pembayaran dan Biaya
            </h2>
            <p className="text-foreground/80 mb-3">
              Pengguna setuju untuk membayar semua biaya yang terkait dengan layanan NitipBarang, termasuk biaya pengiriman, biaya layanan, dan biaya lainnya yang mungkin berlaku. Pembayaran harus dilakukan melalui metode yang disetujui oleh NitipBarang.
            </p>
            <p className="text-foreground/80">
              NitipBarang berhak mengubah biaya layanan dari waktu ke waktu dengan pemberitahuan sebelumnya. Traveler akan menerima pembayaran setelah pengiriman selesai dan dikonfirmasi oleh penerima.
            </p>
          </div>
          
          <div className="bg-card p-6 rounded-xl border border-border mb-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-primary" />
              6. Kebijakan Pembatalan dan Pengembalian Dana
            </h2>
            <p className="text-foreground/80 mb-3">
              Pengguna dapat membatalkan permintaan pengiriman sebelum traveler menerima permintaan tersebut. Jika traveler sudah menerima permintaan, pembatalan hanya dapat dilakukan dengan persetujuan traveler dan mungkin dikenakan biaya pembatalan.
            </p>
            <p className="text-foreground/80">
              Pengembalian dana akan diproses sesuai dengan kebijakan pembatalan yang berlaku. NitipBarang berhak menahan sebagian atau seluruh dana jika pembatalan dilakukan setelah batas waktu yang ditentukan atau karena pelanggaran syarat dan ketentuan.
            </p>
          </div>
          
          <div className="bg-card p-6 rounded-xl border border-border mb-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Users className="w-5 h-5 text-primary" />
              7. Tanggung Jawab Pengguna
            </h2>
            <p className="text-foreground/80 mb-3">
              Pengguna setuju untuk tidak menggunakan layanan NitipBarang untuk:
            </p>
            <ul className="list-disc list-inside text-foreground/80 space-y-1">
              <li>Mengirim barang yang melanggar hukum atau peraturan yang berlaku</li>
              <li>Melakukan penipuan atau aktivitas ilegal lainnya</li>
              <li>Mengganggu atau merusak operasi platform NitipBarang</li>
              <li>Mengungkapkan informasi pribadi pengguna lain tanpa izin</li>
              <li>Melanggar hak kekayaan intelektual pihak ketiga</li>
            </ul>
          </div>
          
          <div className="bg-card p-6 rounded-xl border border-border mb-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" />
              8. Privasi dan Keamanan
            </h2>
            <p className="text-foreground/80 mb-3">
              NitipBarang berkomitmen untuk melindungi privasi dan keamanan informasi pribadi pengguna. Kebijakan privasi kami menjelaskan bagaimana kami mengumpulkan, menggunakan, dan melindungi informasi pribadi Anda.
            </p>
            <p className="text-foreground/80">
              NitipBarang tidak bertanggung jawab atas kebocoran, kehilangan, atau penyalahgunaan informasi pribadi yang disebabkan oleh kelalaian pengguna, akses tidak sah oleh pihak ketiga, atau faktor lain di luar kendali kami.
            </p>
          </div>
          
          <div className="bg-card p-6 rounded-xl border border-border mb-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-primary" />
              9. Batasan Tanggung Jawab
            </h2>
            <p className="text-foreground/80 mb-3">
              NitipBarang tidak bertanggung jawab atas kerugian langsung, tidak langsung, insidental, konsekuensial, atau hukuman apa pun yang timbul dari atau terkait dengan penggunaan layanan kami, termasuk namun tidak terbatas pada kehilangan atau kerusakan barang.
            </p>
            <p className="text-foreground/80">
              NitipBarang tidak menjamin bahwa layanan akan tidak terganggu, tepat waktu, aman, atau bebas dari kesalahan. Pengguna menggunakan layanan kami atas risiko mereka sendiri.
            </p>
          </div>
          
          <div className="bg-card p-6 rounded-xl border border-border mb-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary" />
              10. Hukum yang Berlaku
            </h2>
            <p className="text-foreground/80">
              Syarat dan ketentuan ini diatur oleh dan ditafsirkan sesuai dengan hukum Republik Indonesia. Setiap sengketa yang timbul dari atau terkait dengan syarat dan ketentuan ini akan diselesaikan melalui negosiasi atau, jika tidak dapat diselesaikan, melalui pengadilan yang memiliki yurisdiksi di Jakarta, Indonesia.
            </p>
          </div>
          
          <div className="bg-card p-6 rounded-xl border border-border">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-primary" />
              11. Kontak Kami
            </h2>
            <p className="text-foreground/80 mb-3">
              Jika Anda memiliki pertanyaan tentang syarat dan ketentuan ini, silakan hubungi kami melalui:
            </p>
            <p className="text-foreground/80">
              Email: legal@nitipbarang.id<br />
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

export default SyaratKetentuan