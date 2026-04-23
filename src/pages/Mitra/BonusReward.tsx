import React from 'react';
import { Gift, Star, Trophy, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';

const BonusReward = () => {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="container-custom section-padding">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center">
              <Gift className="w-7 h-7 text-primary-foreground" />
            </div>
            <h1 className="text-3xl font-bold">Bonus & Reward</h1>
          </div>
          
          <p className="text-lg text-foreground/80 mb-8">
            Dapatkan bonus dan reward menarik dengan menjadi mitra setia NitipBarang. Semakin aktif Anda, semakin besar reward yang bisa Anda dapatkan.
          </p>
          
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            <div className="bg-card p-6 rounded-xl border border-border">
              <h2 className="text-xl font-semibold mb-3">Jenis Bonus</h2>
              <ul className="space-y-2 text-foreground/80">
                <li>• Bonus pendaftaran mitra baru</li>
                <li>• Bonus referral mitra lain</li>
                <li>• Bonus bulanan berdasarkan performa</li>
                <li>• Bonus khusus untuk hari raya</li>
                <li>• Bonus loyalitas untuk mitra aktif</li>
              </ul>
            </div>
            
            <div className="bg-card p-6 rounded-xl border border-border">
              <h2 className="text-xl font-semibold mb-3">Cara Mendapatkan Reward</h2>
              <ul className="space-y-2 text-foreground/80">
                <li>• Selesaikan misi harian/mingguan</li>
                <li>• Capai target transaksi bulanan</li>
                <li>• Dapatkan rating positif dari pelanggan</li>
                <li>• Ikuti program promosi khusus</li>
                <li>• Ajak mitra baru bergabung</li>
              </ul>
            </div>
          </div>
          
          <div className="bg-card p-6 rounded-xl border border-border mb-8">
            <h2 className="text-xl font-semibold mb-4">Tingkatan Mitra</h2>
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Star className="w-6 h-6 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="font-medium">Bronze</h3>
                  <p className="text-sm text-foreground/60">Mitra baru dengan 0-50 transaksi</p>
                </div>
                <div className="text-right">
                  <p className="font-medium">Bonus: 5%</p>
                  <p className="text-sm text-foreground/60">dari komisi</p>
                </div>
              </div>
              
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Star className="w-6 h-6 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="font-medium">Silver</h3>
                  <p className="text-sm text-foreground/60">Mitra dengan 51-200 transaksi</p>
                </div>
                <div className="text-right">
                  <p className="font-medium">Bonus: 10%</p>
                  <p className="text-sm text-foreground/60">dari komisi</p>
                </div>
              </div>
              
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Trophy className="w-6 h-6 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="font-medium">Gold</h3>
                  <p className="text-sm text-foreground/60">Mitra dengan 201-500 transaksi</p>
                </div>
                <div className="text-right">
                  <p className="font-medium">Bonus: 15%</p>
                  <p className="text-sm text-foreground/60">dari komisi</p>
                </div>
              </div>
              
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Zap className="w-6 h-6 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="font-medium">Platinum</h3>
                  <p className="text-sm text-foreground/60">Mitra dengan 500+ transaksi</p>
                </div>
                <div className="text-right">
                  <p className="font-medium">Bonus: 20%</p>
                  <p className="text-sm text-foreground/60">dari komisi</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="bg-card p-6 rounded-xl border border-border mb-8">
            <h2 className="text-xl font-semibold mb-4">Reward Bulanan Ini</h2>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="border border-border rounded-lg p-4">
                <h3 className="font-medium mb-2">Top Performer</h3>
                <p className="text-sm text-foreground/60 mb-3">Mitra dengan transaksi terbanyak bulan ini</p>
                <div className="flex items-center justify-between">
                  <p className="text-2xl font-bold text-primary">Rp 5 Juta</p>
                  <Link to="/bonus-reward/top-performer" className="text-primary text-sm font-medium">
                    Detail →
                  </Link>
                </div>
              </div>
              
              <div className="border border-border rounded-lg p-4">
                <h3 className="font-medium mb-2">Best Rating</h3>
                <p className="text-sm text-foreground/60 mb-3">Mitra dengan rating tertinggi bulan ini</p>
                <div className="flex items-center justify-between">
                  <p className="text-2xl font-bold text-primary">Trip Bali</p>
                  <Link to="/bonus-reward/best-rating" className="text-primary text-sm font-medium">
                    Detail →
                  </Link>
                </div>
              </div>
            </div>
          </div>
          
        
        </div>
      </div>
    </div>
  );
};

export default BonusReward;