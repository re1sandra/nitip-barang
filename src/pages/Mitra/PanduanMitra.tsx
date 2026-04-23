// src/pages/Mitra/PanduanMitra.tsx

import React from 'react';
import { BookOpen, Users, Package, DollarSign, Shield, HelpCircle } from 'lucide-react';
import { Link } from 'react-router-dom'; // --- TAMBAHKAN BARIS INI ---

const PanduanMitra = () => {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="container-custom section-padding">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center">
              <BookOpen className="w-7 h-7 text-primary-foreground" />
            </div>
            <h1 className="text-3xl font-bold">Panduan Mitra</h1>
          </div>
          
          <p className="text-lg text-foreground/80 mb-8">
            Panduan lengkap untuk mitra NitipBarang. Pelajari cara menggunakan platform, memaksimalkan penghasilan, dan menyelesaikan masalah yang mungkin terjadi.
          </p>
          
          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-4">Kategori Panduan</h2>
            <div className="grid md:grid-cols-2 gap-4">
              <Link to="/panduan-mitra/getting-started" className="bg-card p-4 rounded-xl border border-border hover:border-primary transition-colors flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Users className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-medium">Memulai Sebagai Mitra</h3>
                  <p className="text-sm text-foreground/60">Panduan dasar untuk mitra baru</p>
                </div>
              </Link>
              
              <Link to="/panduan-mitra/managing-orders" className="bg-card p-4 rounded-xl border border-border hover:border-primary transition-colors flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Package className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-medium">Mengelola Pesanan</h3>
                  <p className="text-sm text-foreground/60">Cara mengelola pesanan dengan efisien</p>
                </div>
              </Link>
              
              <Link to="/panduan-mitra/payments" className="bg-card p-4 rounded-xl border border-border hover:border-primary transition-colors flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <DollarSign className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-medium">Pembayaran & Komisi</h3>
                  <p className="text-sm text-foreground/60">Informasi tentang sistem pembayaran</p>
                </div>
              </Link>
              
              <Link to="/panduan-mitra/security" className="bg-card p-4 rounded-xl border border-border hover:border-primary transition-colors flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Shield className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-medium">Keamanan</h3>
                  <p className="text-sm text-foreground/60">Tips keamanan untuk mitra</p>
                </div>
              </Link>
            </div>
          </div>
          
          <div className="bg-card p-6 rounded-xl border border-border mb-8">
            <h2 className="text-xl font-semibold mb-4">Panduan Populer</h2>
            <div className="space-y-4">
              <div className="pb-4 border-b border-border">
                <h3 className="font-medium mb-2">Cara Memverifikasi Akun Mitra</h3>
                <p className="text-sm text-foreground/60 mb-2">Langkah-langkah verifikasi akun mitra untuk mulai menerima pesanan...</p>
                <Link to="/panduan-mitra/verification" className="text-primary text-sm font-medium">
                  Baca Selengkapnya →
                </Link>
              </div>
              
              <div className="pb-4 border-b border-border">
                <h3 className="font-medium mb-2">Tips Meningkatkan Rating sebagai Traveler</h3>
                <p className="text-sm text-foreground/60 mb-2">Cara meningkatkan rating dan mendapatkan lebih banyak pesanan...</p>
                <Link to="/panduan-mitra/rating-tips" className="text-primary text-sm font-medium">
                  Baca Selengkapnya →
                </Link>
              </div>
              
              <div className="pb-4 border-b border-border">
                <h3 className="font-medium mb-2">Menangani Komplain Pelanggan</h3>
                <p className="text-sm text-foreground/60 mb-2">Cara efektif menangani komplain dari pelanggan...</p>
                <Link to="/panduan-mitra/handling-complaints" className="text-primary text-sm font-medium">
                  Baca Selengkapnya →
                </Link>
              </div>
              
              <div>
                <h3 className="font-medium mb-2">Cara Mengoptimalkan Jadwal Perjalanan</h3>
                <p className="text-sm text-foreground/60 mb-2">Tips mengatur jadwal perjalanan untuk maksimalkan penghasilan...</p>
                <Link to="/panduan-mitra/schedule-optimization" className="text-primary text-sm font-medium">
                  Baca Selengkapnya →
                </Link>
              </div>
            </div>
          </div>
          
          <div className="bg-card p-6 rounded-xl border border-border">
            <div className="flex items-center gap-3 mb-4">
              <HelpCircle className="w-6 h-6 text-primary" />
              <h2 className="text-xl font-semibold">Butuh Bantuan?</h2>
            </div>
            <p className="text-foreground/80 mb-4">
              Tidak menemukan jawaban yang Anda cari? Tim dukungan kami siap membantu Anda.
            </p>
            <Link to="/bantuan/hubungi-kami" className="bg-primary text-primary-foreground px-6 py-3 rounded-lg font-medium hover:bg-primary/90 transition-colors inline-block">
              Hubungi Dukungan
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PanduanMitra;