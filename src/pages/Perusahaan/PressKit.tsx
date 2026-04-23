import React from 'react';
import { Download, FileText, Image, Video } from 'lucide-react';

const PressKit = () => {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="container-custom section-padding">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center">
              <FileText className="w-7 h-7 text-primary-foreground" />
            </div>
            <h1 className="text-3xl font-bold">Press Kit</h1>
          </div>
          
          <p className="text-lg text-foreground/80 mb-8">
            Sumber daya untuk media, jurnalis, dan siapa pun yang ingin menulis tentang NitipBarang. Unduh logo, gambar, dan informasi perusahaan kami di sini.
          </p>
          
          <div className="bg-card p-6 rounded-xl border border-border mb-8">
            <h2 className="text-xl font-semibold mb-4">Tentang NitipBarang</h2>
            <p className="text-foreground/80 mb-4">
              NitipBarang adalah platform pengiriman barang yang inovatif, menghubungkan pengirim dengan traveler yang dapat membawa barang ke berbagai tujuan dengan biaya lebih terjangkau. Didirikan pada tahun 2020, NitipBarang telah berkembang menjadi platform terkemuka dengan lebih dari 10.000 traveler aktif dan 500+ mitra pos di seluruh Indonesia.
            </p>
            <p className="text-foreground/80">
              Kami berkomitmen untuk menciptakan ekosistem logistik yang berkelanjutan dengan memanfaatkan perjalanan yang sudah ada, mengurangi jejak karbon, dan menciptakan peluang penghasilan bagi masyarakat.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            <div className="bg-card p-6 rounded-xl border border-border">
              <h2 className="text-xl font-semibold mb-4">Fakta Cepat</h2>
              <ul className="space-y-2 text-foreground/80">
                <li><strong>Didirikan:</strong> 2020</li>
                <li><strong>CEO:</strong> Ahmad Rizki</li>
                <li><strong>Kantor Pusat:</strong> Jakarta, Indonesia</li>
                <li><strong>Karyawan:</strong> 100+</li>
                <li><strong>Traveler Aktif:</strong> 10.000+</li>
                <li><strong>Mitra Pos:</strong> 500+</li>
                <li><strong>Pengiriman Sukses:</strong> 100.000+</li>
                <li><strong>Cakupan:</strong> 50+ kota di Indonesia</li>
              </ul>
            </div>
            
            <div className="bg-card p-6 rounded-xl border border-border">
              <h2 className="text-xl font-semibold mb-4">Misi & Visi</h2>
              <div className="mb-4">
                <h3 className="font-medium mb-2">Visi</h3>
                <p className="text-foreground/80 text-sm">
                  Menjadi platform pengiriman barang terdepan di Indonesia yang menghubungkan pengirim dengan traveler secara aman, efisien, dan terpercaya.
                </p>
              </div>
              <div>
                <h3 className="font-medium mb-2">Misi</h3>
                <ul className="space-y-1 text-foreground/80 text-sm">
                  <li>• Menyediakan layanan pengiriman yang terjangkau</li>
                  <li>• Menciptakan peluang penghasilan bagi traveler</li>
                  <li>• Membangun ekosistem logistik yang berkelanjutan</li>
                  <li>• Memberikan pengalaman pengguna yang terbaik</li>
                </ul>
              </div>
            </div>
          </div>
          
          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-4">Aset Media</h2>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="bg-card p-6 rounded-xl border border-border">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-3">
                  <Image className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-medium mb-2">Logo</h3>
                <p className="text-sm text-foreground/60 mb-4">
                  Logo NitipBarang dalam berbagai format dan ukuran
                </p>
                <button className="w-full bg-primary text-primary-foreground px-4 py-2 rounded-lg font-medium hover:bg-primary/90 transition-colors flex items-center justify-center gap-2">
                  <Download className="w-4 h-4" />
                  Unduh
                </button>
              </div>
              
              <div className="bg-card p-6 rounded-xl border border-border">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-3">
                  <Image className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-medium mb-2">Gambar Tim</h3>
                <p className="text-sm text-foreground/60 mb-4">
                  Foto tim dan kantor NitipBarang untuk penggunaan media
                </p>
                <button className="w-full bg-primary text-primary-foreground px-4 py-2 rounded-lg font-medium hover:bg-primary/90 transition-colors flex items-center justify-center gap-2">
                  <Download className="w-4 h-4" />
                  Unduh
                </button>
              </div>
              
              <div className="bg-card p-6 rounded-xl border border-border">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-3">
                  <Video className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-medium mb-2">Video</h3>
                <p className="text-sm text-foreground/60 mb-4">
                  Video profil dan demo produk NitipBarang
                </p>
                <button className="w-full bg-primary text-primary-foreground px-4 py-2 rounded-lg font-medium hover:bg-primary/90 transition-colors flex items-center justify-center gap-2">
                  <Download className="w-4 h-4" />
                  Unduh
                </button>
              </div>
            </div>
          </div>
          
          <div className="bg-card p-6 rounded-xl border border-border mb-8">
            <h2 className="text-xl font-semibold mb-4">Kontak Media</h2>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-medium mb-2">Untuk Inquiries Media</h3>
                <p className="text-foreground/80 mb-1">Nama: Siti Nurhaliza</p>
                <p className="text-foreground/80 mb-1">Jabatan: Head of Communications</p>
                <p className="text-foreground/80 mb-1">Email: media@nitipbarang.id</p>
                <p className="text-foreground/80">Telepon: +62 812 3456 7891</p>
              </div>
              
              <div>
                <h3 className="font-medium mb-2">Untuk Inquiries Bisnis</h3>
                <p className="text-foreground/80 mb-1">Nama: Budi Santoso</p>
                <p className="text-foreground/80 mb-1">Jabatan: Head of Business Development</p>
                <p className="text-foreground/80 mb-1">Email: partnership@nitipbarang.id</p>
                <p className="text-foreground/80">Telepon: +62 812 3456 7892</p>
              </div>
            </div>
          </div>
          
          <div className="bg-card p-6 rounded-xl border border-border">
            <h2 className="text-xl font-semibold mb-4">Panduan Penggunaan Merek</h2>
            <p className="text-foreground/80 mb-4">
              Nama "NitipBarang" dan logo NitipBarang adalah merek dagang terdaftar dari PT NitipBarang Indonesia. Penggunaan merek kami harus mengikuti panduan berikut:
            </p>
            <ul className="space-y-2 text-foreground/80">
              <li>• Gunakan logo NitipBarang hanya seperti yang disediakan dalam Press Kit ini</li>
              <li>• Jangan mengubah warna, proporsi, atau elemen logo</li>
              <li>• Berikan ruang yang cukup di sekitar logo (minimal setinggi huruf 'N' dalam logo)</li>
              <li>• Gunakan "NitipBarang" sebagai satu kata, dengan 'N' dan 'B' kapital</li>
              <li>• Jangan menggunakan merek kami dengan cara yang menyesatkan atau menyatakan sponsor</li>
              <li>• Untuk penggunaan di luar panduan ini, harap hubungi media@nitipbarang.id</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PressKit;