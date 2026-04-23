import React from 'react';
import { Users, Target, Award, Globe } from 'lucide-react';

const TentangKami = () => {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="container-custom section-padding">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center">
              <Users className="w-7 h-7 text-primary-foreground" />
            </div>
            <h1 className="text-3xl font-bold">Tentang Kami</h1>
          </div>
          
          <p className="text-lg text-foreground/80 mb-8">
            NitipBarang adalah platform pengiriman barang yang inovatif, menghubungkan pengirim dengan traveler yang dapat membawa barang ke berbagai tujuan dengan biaya lebih terjangkau.
          </p>
          
          <div className="bg-card p-6 rounded-xl border border-border mb-8">
            <h2 className="text-xl font-semibold mb-4">Sejarah Kami</h2>
            <p className="text-foreground/80 mb-4">
              Didirikan pada tahun 2020, NitipBarang lahir dari ide sederhana untuk memanfaatkan perjalanan orang lain sebagai sarana pengiriman barang yang lebih efisien. Kami melihat banyak orang yang bepergian antar kota atau negara dengan bagasi yang tidak penuh, sementara di sisi lain banyak orang yang perlu mengirim barang dengan biaya mahal.
            </p>
            <p className="text-foreground/80">
              Hari ini, NitipBarang telah berkembang menjadi platform terkemuka dengan lebih dari 10.000 traveler aktif dan 500+ mitra pos di seluruh Indonesia. Kami terus berinovasi untuk memberikan layanan terbaik bagi pengguna kami.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            <div className="bg-card p-6 rounded-xl border border-border">
              <h2 className="text-xl font-semibold mb-3">Visi</h2>
              <p className="text-foreground/80">
                Menjadi platform pengiriman barang terdepan di Indonesia yang menghubungkan pengirim dengan traveler secara aman, efisien, dan terpercaya.
              </p>
            </div>
            
            <div className="bg-card p-6 rounded-xl border border-border">
              <h2 className="text-xl font-semibold mb-3">Misi</h2>
              <ul className="space-y-2 text-foreground/80">
                <li>• Menyediakan layanan pengiriman yang terjangkau</li>
                <li>• Menciptakan peluang penghasilan bagi traveler</li>
                <li>• Membangun ekosistem logistik yang berkelanjutan</li>
                <li>• Memberikan pengalaman pengguna yang terbaik</li>
              </ul>
            </div>
          </div>
          
          <div className="grid md:grid-cols-4 gap-6 mb-8">
            <div className="bg-card p-6 rounded-xl border border-border flex flex-col items-center text-center">
              <Globe className="w-12 h-12 text-primary mb-3" />
              <h2 className="text-2xl font-bold mb-1">50+</h2>
              <p className="text-foreground/80">Kota Tersedia</p>
            </div>
            
            <div className="bg-card p-6 rounded-xl border border-border flex flex-col items-center text-center">
              <Users className="w-12 h-12 text-primary mb-3" />
              <h2 className="text-2xl font-bold mb-1">10.000+</h2>
              <p className="text-foreground/80">Traveler Aktif</p>
            </div>
            
            <div className="bg-card p-6 rounded-xl border border-border flex flex-col items-center text-center">
              <Target className="w-12 h-12 text-primary mb-3" />
              <h2 className="text-2xl font-bold mb-1">100.000+</h2>
              <p className="text-foreground/80">Pengiriman Sukses</p>
            </div>
            
            <div className="bg-card p-6 rounded-xl border border-border flex flex-col items-center text-center">
              <Award className="w-12 h-12 text-primary mb-3" />
              <h2 className="text-2xl font-bold mb-1">4.8/5</h2>
              <p className="text-foreground/80">Rating Pengguna</p>
            </div>
          </div>
          
          <div className="bg-card p-6 rounded-xl border border-border mb-8">
            <h2 className="text-xl font-semibold mb-4">Tim Kami</h2>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="w-24 h-24 rounded-full bg-primary/10 mx-auto mb-3"></div>
                <h3 className="font-medium">Ahmad Rizki</h3>
                <p className="text-sm text-foreground/60">CEO & Founder</p>
              </div>
              
              <div className="text-center">
                <div className="w-24 h-24 rounded-full bg-primary/10 mx-auto mb-3"></div>
                <h3 className="font-medium">Siti Nurhaliza</h3>
                <p className="text-sm text-foreground/60">COO</p>
              </div>
              
              <div className="text-center">
                <div className="w-24 h-24 rounded-full bg-primary/10 mx-auto mb-3"></div>
                <h3 className="font-medium">Budi Santoso</h3>
                <p className="text-sm text-foreground/60">CTO</p>
              </div>
            </div>
          </div>
          
          <div className="bg-card p-6 rounded-xl border border-border">
            <h2 className="text-xl font-semibold mb-4">Penghargaan</h2>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="flex items-center gap-3">
                <Award className="w-10 h-10 text-primary" />
                <div>
                  <h3 className="font-medium">Startup Terbaik 2023</h3>
                  <p className="text-sm text-foreground/60">Tech Indonesia Awards</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <Award className="w-10 h-10 text-primary" />
                <div>
                  <h3 className="font-medium">Inovasi Logistik 2022</h3>
                  <p className="text-sm text-foreground/60">Indonesia Logistics Awards</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TentangKami;