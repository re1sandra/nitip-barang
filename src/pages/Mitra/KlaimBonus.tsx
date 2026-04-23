// src/pages/Mitra/KlaimBonus.tsx

import React, { useState } from 'react';
import { Gift, DollarSign, CheckCircle, Clock, XCircle, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

// Tipe data untuk bonus
interface Bonus {
  id: string;
  name: string;
  amount: number;
  description: string;
  status: 'available' | 'claimed' | 'processing';
  claimDate?: string;
}

// Tipe data untuk riwayat klaim
interface ClaimHistory {
  id: string;
  bonusName: string;
  amount: number;
  claimDate: string;
  status: 'success' | 'processing' | 'failed';
}

const KlaimBonus = () => {
  // State untuk data bonus (dalam aplikasi nyata, ini akan diambil dari API)
  const [bonuses, setBonuses] = useState<Bonus[]>([
    {
      id: '1',
      name: 'Bonus Pendaftaran Mitra',
      amount: 50000,
      description: 'Bonus selamat datang untuk mitra baru.',
      status: 'available'
    },
    {
      id: '2',
      name: 'Bonus Referral',
      amount: 75000,
      description: 'Bonus karena berhasil mengajak mitra baru.',
      status: 'processing',
      claimDate: '25 Januari 2026'
    },
    {
      id: '3',
      name: 'Bonus Performa Bulanan',
      amount: 150000,
      description: 'Bonus karena mencapai target transaksi bulan ini.',
      status: 'available'
    },
    {
      id: '4',
      name: 'Bonus Rating 5 Bintang',
      amount: 100000,
      description: 'Bonus karena mendapatkan rata-rata rating 5 bintang.',
      status: 'claimed',
      claimDate: '10 Januari 2026'
    }
  ]);

  // State untuk riwayat klaim
  const [claimHistory] = useState<ClaimHistory[]>([
    {
      id: 'h1',
      bonusName: 'Bonus Rating 5 Bintang',
      amount: 100000,
      claimDate: '10 Januari 2026',
      status: 'success'
    },
    {
      id: 'h2',
      bonusName: 'Bonus Referral Desember',
      amount: 75000,
      claimDate: '5 Januari 2026',
      status: 'success'
    }
  ]);

  // Fungsi untuk menangani klaim bonus
  const handleClaim = (bonusId: string) => {
    // Dalam aplikasi nyata, Anda akan melakukan panggilan API di sini
    setBonuses(prevBonuses =>
      prevBonuses.map(bonus =>
        bonus.id === bonusId
          ? { ...bonus, status: 'processing' as const, claimDate: new Date().toLocaleDateString('id-ID') }
          : bonus
      )
    );
    alert('Permintaan klaim Anda sedang diproses!');
  };

  // Hitung total bonus yang tersedia
  const totalAvailableBonus = bonuses
    .filter(bonus => bonus.status === 'available')
    .reduce((total, bonus) => total + bonus.amount, 0);

  // Fungsi untuk mendapatkan ikon status
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'processing':
        return <Clock className="w-5 h-5 text-yellow-500" />;
      case 'failed':
        return <XCircle className="w-5 h-5 text-red-500" />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="container-custom section-padding">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="flex items-center gap-4 mb-8">
            <Link to="/bonus-reward" className="p-2 rounded-lg hover:bg-accent transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center">
                <Gift className="w-7 h-7 text-primary-foreground" />
              </div>
              <h1 className="text-3xl font-bold">Klaim Bonus</h1>
            </div>
          </div>

          {/* Total Bonus Tersedia */}
          <div className="bg-primary text-primary-foreground p-6 rounded-xl mb-8">
            <h2 className="text-xl font-semibold mb-2">Total Bonus Tersedia</h2>
            <p className="text-3xl font-bold">Rp {totalAvailableBonus.toLocaleString('id-ID')}</p>
            <p className="text-sm opacity-80 mt-1">Segera klaim bonus Anda sebelum kadaluarsa!</p>
          </div>

          {/* Daftar Bonus Tersedia */}
          <div className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">Bonus Tersedia</h2>
            <div className="space-y-4">
              {bonuses.map((bonus) => (
                <div key={bonus.id} className="bg-card p-6 rounded-xl border border-border">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg mb-1">{bonus.name}</h3>
                      <p className="text-foreground/60 text-sm mb-2">{bonus.description}</p>
                      <div className="flex items-center gap-4 text-sm">
                        <span className="font-bold text-lg text-primary">Rp {bonus.amount.toLocaleString('id-ID')}</span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          bonus.status === 'available' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                          bonus.status === 'processing' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' :
                          'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                        }`}>
                          {bonus.status === 'available' ? 'Tersedia' :
                           bonus.status === 'processing' ? 'Sedang Diproses' :
                           'Sudah Diklaim'}
                        </span>
                        {bonus.claimDate && <span className="text-foreground/60">Diklaim: {bonus.claimDate}</span>}
                      </div>
                    </div>
                    <div>
                      {bonus.status === 'available' ? (
                        <button
                          onClick={() => handleClaim(bonus.id)}
                          className="bg-primary text-primary-foreground px-6 py-2 rounded-lg font-medium hover:bg-primary/90 transition-colors flex items-center gap-2"
                        >
                          <DollarSign className="w-4 h-4" />
                          Klaim Sekarang
                        </button>
                      ) : bonus.status === 'processing' ? (
                        <button disabled className="bg-muted text-muted-foreground px-6 py-2 rounded-lg font-medium flex items-center gap-2 cursor-not-allowed">
                          <Clock className="w-4 h-4" />
                          Sedang Diproses
                        </button>
                      ) : (
                        <button disabled className="bg-muted text-muted-foreground px-6 py-2 rounded-lg font-medium flex items-center gap-2 cursor-not-allowed">
                          <CheckCircle className="w-4 h-4" />
                          Sudah Diklaim
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Riwayat Klaim */}
          <div>
            <h2 className="text-2xl font-semibold mb-4">Riwayat Klaim</h2>
            <div className="bg-card rounded-xl border border-border overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-muted">
                    <tr>
                      <th className="text-left p-4 font-medium">Tanggal Klaim</th>
                      <th className="text-left p-4 font-medium">Jenis Bonus</th>
                      <th className="text-left p-4 font-medium">Jumlah</th>
                      <th className="text-left p-4 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {claimHistory.map((history) => (
                      <tr key={history.id} className="border-t border-border">
                        <td className="p-4">{history.claimDate}</td>
                        <td className="p-4">{history.bonusName}</td>
                        <td className="p-4 font-medium">Rp {history.amount.toLocaleString('id-ID')}</td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            {getStatusIcon(history.status)}
                            <span className="text-sm">
                              {history.status === 'success' ? 'Berhasil' :
                               history.status === 'processing' ? 'Diproses' :
                               'Gagal'}
                            </span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default KlaimBonus;