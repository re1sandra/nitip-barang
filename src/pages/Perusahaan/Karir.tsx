import React from 'react';
import { Briefcase, Users, MapPin, Clock } from 'lucide-react';

const Karir = () => {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="container-custom section-padding">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center">
              <Briefcase className="w-7 h-7 text-primary-foreground" />
            </div>
            <h1 className="text-3xl font-bold">Karir</h1>
          </div>
          
          <p className="text-lg text-foreground/80 mb-8">
            Bergabunglah dengan tim NitipBarang dan jadilah bagian dari revolusi industri logistik di Indonesia. Kami mencari talenta terbaik yang bersemangat untuk membuat perubahan.
          </p>
          
          <div className="bg-card p-6 rounded-xl border border-border mb-8">
            <h2 className="text-xl font-semibold mb-4">Mengapa Bergabung dengan NitipBarang?</h2>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-medium mb-2 flex items-center gap-2">
                  <Users className="w-5 h-5 text-primary" />
                  Tim Hebat
                </h3>
                <p className="text-sm text-foreground/80">
                  Bergabung dengan tim yang bersemangat, kreatif, dan berdedikasi untuk menciptakan dampak positif.
                </p>
              </div>
              
              <div>
                <h3 className="font-medium mb-2 flex items-center gap-2">
                  <Briefcase className="w-5 h-5 text-primary" />
                  Pengembangan Karir
                </h3>
                <p className="text-sm text-foreground/80">
                  Dukungan untuk pengembangan profesional dengan peluang belajar dan tumbuh bersama perusahaan.
                </p>
              </div>
              
              <div>
                <h3 className="font-medium mb-2 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-primary" />
                  Fleksibilitas
                </h3>
                <p className="text-sm text-foreground/80">
                  Opsi kerja hybrid dan fleksibel untuk mendukung keseimbangan kerja dan kehidupan pribadi.
                </p>
              </div>
              
              <div>
                <h3 className="font-medium mb-2 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-primary" />
                  Lokasi Strategis
                </h3>
                <p className="text-sm text-foreground/80">
                  Kantor pusat di Jakarta dengan akses mudah dan fasilitas modern untuk mendukung produktivitas.
                </p>
              </div>
            </div>
          </div>
          
          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-4">Lowongan Tersedia</h2>
            <div className="space-y-4">
              <div className="bg-card p-6 rounded-xl border border-border">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div>
                    <h3 className="font-medium text-lg mb-1">Frontend Developer</h3>
                    <div className="flex flex-wrap gap-3 text-sm text-foreground/60">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        Jakarta
                      </span>
                      <span className="flex items-center gap-1">
                        <Briefcase className="w-4 h-4" />
                        Full-time
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="w-4 h-4" />
                        Teknologi
                      </span>
                    </div>
                  </div>
                  <button className="bg-primary text-primary-foreground px-4 py-2 rounded-lg font-medium hover:bg-primary/90 transition-colors">
                    Lamar Sekarang
                  </button>
                </div>
              </div>
              
              <div className="bg-card p-6 rounded-xl border border-border">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div>
                    <h3 className="font-medium text-lg mb-1">Business Development Manager</h3>
                    <div className="flex flex-wrap gap-3 text-sm text-foreground/60">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        Jakarta
                      </span>
                      <span className="flex items-center gap-1">
                        <Briefcase className="w-4 h-4" />
                        Full-time
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="w-4 h-4" />
                        Bisnis
                      </span>
                    </div>
                  </div>
                  <button className="bg-primary text-primary-foreground px-4 py-2 rounded-lg font-medium hover:bg-primary/90 transition-colors">
                    Lamar Sekarang
                  </button>
                </div>
              </div>
              
              <div className="bg-card p-6 rounded-xl border border-border">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div>
                    <h3 className="font-medium text-lg mb-1">Customer Service Representative</h3>
                    <div className="flex flex-wrap gap-3 text-sm text-foreground/60">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        Surabaya
                      </span>
                      <span className="flex items-center gap-1">
                        <Briefcase className="w-4 h-4" />
                        Full-time
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="w-4 h-4" />
                        Layanan Pelanggan
                      </span>
                    </div>
                  </div>
                  <button className="bg-primary text-primary-foreground px-4 py-2 rounded-lg font-medium hover:bg-primary/90 transition-colors">
                    Lamar Sekarang
                  </button>
                </div>
              </div>
              
              <div className="bg-card p-6 rounded-xl border border-border">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div>
                    <h3 className="font-medium text-lg mb-1">Marketing Specialist</h3>
                    <div className="flex flex-wrap gap-3 text-sm text-foreground/60">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        Jakarta
                      </span>
                      <span className="flex items-center gap-1">
                        <Briefcase className="w-4 h-4" />
                        Full-time
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="w-4 h-4" />
                        Pemasaran
                      </span>
                    </div>
                  </div>
                  <button className="bg-primary text-primary-foreground px-4 py-2 rounded-lg font-medium hover:bg-primary/90 transition-colors">
                    Lamar Sekarang
                  </button>
                </div>
              </div>
            </div>
          </div>
          
          <div className="bg-card p-6 rounded-xl border border-border">
            <h2 className="text-xl font-semibold mb-4">Proses Rekrutmen</h2>
            <div className="grid md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center mx-auto mb-2 font-medium">
                  1
                </div>
                <h3 className="font-medium mb-1">Seleksi Administrasi</h3>
                <p className="text-sm text-foreground/60">Review CV dan portofolio</p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center mx-auto mb-2 font-medium">
                  2
                </div>
                <h3 className="font-medium mb-1">Wawancara HR</h3>
                <p className="text-sm text-foreground/60">Diskusi tentang pengalaman dan motivasi</p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center mx-auto mb-2 font-medium">
                  3
                </div>
                <h3 className="font-medium mb-1">Wawancara User</h3>
                <p className="text-sm text-foreground/60">Diskusi teknis dengan tim terkait</p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center mx-auto mb-2 font-medium">
                  4
                </div>
                <h3 className="font-medium mb-1">Keputusan Final</h3>
                <p className="text-sm text-foreground/60">Penawaran dan onboarding</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Karir