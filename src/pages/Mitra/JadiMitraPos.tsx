import React from 'react';
import { Store, MapPin, DollarSign, Users } from 'lucide-react';
import { Link } from 'react-router-dom';

const JadiMitraPos = () => {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="container-custom section-padding">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center">
              <Store className="w-7 h-7 text-primary-foreground" />
            </div>
            <h1 className="text-3xl font-bold">Jadi Mitra Pos</h1>
          </div>
          
          <p className="text-lg text-foreground/80 mb-8">
            Jadikan toko atau kantor Anda sebagai mitra pos NitipBarang dan dapatkan keuntungan dari setiap transaksi yang terjadi di lokasi Anda.
          </p>
          
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            <div className="bg-card p-6 rounded-xl border border-border">
              <h2 className="text-xl font-semibold mb-3">Manfaat Menjadi Mitra Pos</h2>
              <ul className="space-y-2 text-foreground/80">
                <li>• Komisi dari setiap transaksi di lokasi Anda</li>
                <li>• Meningkatkan traffic ke toko/kantor Anda</li>
                <li>• Promosi gratis di platform NitipBarang</li>
                <li>• Akses ke sistem manajemen yang mudah</li>
                <li>• Peluang ekspansi bisnis</li>
              </ul>
            </div>
            
            <div className="bg-card p-6 rounded-xl border border-border">
              <h2 className="text-xl font-semibold mb-3">Persyaratan Menjadi Mitra Pos</h2>
              <ul className="space-y-2 text-foreground/80">
                <li>• Memiliki lokasi fisik (toko/kantor)</li>
                <li>• Lokasi strategis dan mudah diakses</li>
                <li>• Jam operasional minimal 8 jam/hari</li>
                <li>• Memiliki karyawan yang dapat diandalkan</li>
                <li>• Melengkapi dokumen persyaratan</li>
              </ul>
            </div>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <div className="bg-card p-6 rounded-xl border border-border flex flex-col items-center text-center">
              <MapPin className="w-12 h-12 text-primary mb-3" />
              <h2 className="text-xl font-semibold mb-2">500+</h2>
              <p className="text-foreground/80">Lokasi Mitra Pos</p>
            </div>
            
            <div className="bg-card p-6 rounded-xl border border-border flex flex-col items-center text-center">
              <DollarSign className="w-12 h-12 text-primary mb-3" />
              <h2 className="text-xl font-semibold mb-2">15%</h2>
              <p className="text-foreground/80">Komisi Per Transaksi</p>
            </div>
            
            <div className="bg-card p-6 rounded-xl border border-border flex flex-col items-center text-center">
              <Users className="w-12 h-12 text-primary mb-3" />
              <h2 className="text-xl font-semibold mb-2">50+</h2>
              <p className="text-foreground/80">Transaksi/Hari</p>
            </div>
          </div>
          
          <div className="bg-card p-6 rounded-xl border border-border mb-8">
            <h2 className="text-xl font-semibold mb-3">Proses Pendaftaran</h2>
            <div className="space-y-3">
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center flex-shrink-0 font-medium">
                  1
                </div>
                <div>
                  <p className="font-medium">Isi Formulir Pendaftaran</p>
                  <p className="text-sm text-foreground/60">Lengkapi data diri dan informasi lokasi bisnis Anda</p>
                </div>
              </div>
              
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center flex-shrink-0 font-medium">
                  2
                </div>
                <div>
                  <p className="font-medium">Verifikasi Dokumen</p>
                  <p className="text-sm text-foreground/60">Upload dokumen persyaratan yang diperlukan</p>
                </div>
              </div>
              
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center flex-shrink-0 font-medium">
                  3
                </div>
                <div>
                  <p className="font-medium">Survey Lokasi</p>
                  <p className="text-sm text-foreground/60">Tim kami akan melakukan survey ke lokasi Anda</p>
                </div>
              </div>
              
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center flex-shrink-0 font-medium">
                  4
                </div>
                <div>
                  <p className="font-medium">Persetujuan & Pelatihan</p>
                  <p className="text-sm text-foreground/60">Jika disetujui, Anda akan mengikuti pelatihan singkat</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="flex justify-center">
            <Link to="/jadi-mitra-pos/daftar" className="bg-primary text-primary-foreground px-6 py-3 rounded-lg font-medium hover:bg-primary/90 transition-colors">
              Daftar Sebagai Mitra Pos
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JadiMitraPos