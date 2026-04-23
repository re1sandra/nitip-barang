import React from 'react';
import { Plane, Users, DollarSign, Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';

const JadiTraveler = () => {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="container-custom section-padding">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center">
              <Plane className="w-7 h-7 text-primary-foreground" />
            </div>
            <h1 className="text-3xl font-bold">Jadi Traveler</h1>
          </div>
          
          <p className="text-lg text-foreground/80 mb-8">
            Dapatkan penghasilan tambahan dengan menjadi traveler di NitipBarang. Bawa barang orang lain saat Anda bepergian dan dapatkan komisi menarik.
          </p>
          
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            <div className="bg-card p-6 rounded-xl border border-border">
              <h2 className="text-xl font-semibold mb-3">Cara Menjadi Traveler</h2>
              <ol className="space-y-2 text-foreground/80">
                <li>1. Daftar sebagai traveler di platform kami</li>
                <li>2. Verifikasi identitas Anda</li>
                <li>3. Isi jadwal perjalanan Anda</li>
                <li>4. Terima permintaan titip barang</li>
                <li>5. Lakukan pengiriman dan dapatkan pembayaran</li>
              </ol>
            </div>
            
            <div className="bg-card p-6 rounded-xl border border-border">
              <h2 className="text-xl font-semibold mb-3">Keuntungan Menjadi Traveler</h2>
              <ul className="space-y-2 text-foreground/80">
                <li>• Penghasilan tambahan hingga 50% dari biaya pengiriman</li>
                <li>• Fleksibel, bisa memilih permintaan yang sesuai</li>
                <li>• Jaringan traveler yang luas</li>
                <li>• Sistem keamanan yang terjamin</li>
                <li>• Rating dan review positif meningkatkan kepercayaan</li>
              </ul>
            </div>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <div className="bg-card p-6 rounded-xl border border-border flex flex-col items-center text-center">
              <Users className="w-12 h-12 text-primary mb-3" />
              <h2 className="text-xl font-semibold mb-2">10.000+</h2>
              <p className="text-foreground/80">Traveler Aktif</p>
            </div>
            
            <div className="bg-card p-6 rounded-xl border border-border flex flex-col items-center text-center">
              <DollarSign className="w-12 h-12 text-primary mb-3" />
              <h2 className="text-xl font-semibold mb-2">Rp 5 Juta</h2>
              <p className="text-foreground/80">Rata-rata Penghasilan/Bulan</p>
            </div>
            
            <div className="bg-card p-6 rounded-xl border border-border flex flex-col items-center text-center">
              <Calendar className="w-12 h-12 text-primary mb-3" />
              <h2 className="text-xl font-semibold mb-2">Fleksibel</h2>
              <p className="text-foreground/80">Atur Jadwal Sendiri</p>
            </div>
          </div>
          
          <div className="bg-card p-6 rounded-xl border border-border mb-8">
            <h2 className="text-xl font-semibold mb-3">Testimoni Traveler</h2>
            <div className="space-y-4">
              <div className="border-l-4 border-primary pl-4">
                <p className="text-foreground/80 mb-2">"Bergabung dengan NitipBarang telah mengubah cara saya bepergian. Sekarang saya bisa mendapatkan penghasilan tambahan saat liburan!"</p>
                <p className="text-sm font-medium">Budi Santoso, Traveler Jakarta-Singapura</p>
              </div>
              
              <div className="border-l-4 border-primary pl-4">
                <p className="text-foreground/80 mb-2">"Sistem yang aman dan transparan membuat saya nyaman menjadi traveler di platform ini. Komisi juga lumayan besar!"</p>
                <p className="text-sm font-medium">Maya Putri, Traveler Surabaya-Bali</p>
              </div>
            </div>
          </div>
          
          <div className="flex justify-center">
            <Link to="/jadi-traveler/daftar" className="bg-primary text-primary-foreground px-6 py-3 rounded-lg font-medium hover:bg-primary/90 transition-colors">
              Daftar Sebagai Traveler
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JadiTraveler;