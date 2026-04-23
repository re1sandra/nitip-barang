import React from 'react';
import { Package, ArrowRight, CheckCircle, Clock, Shield, Headphones, TrendingUp, MapPin, UserCheck, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';

const KirimBarang = () => {
  const features = [
    { icon: TrendingUp, text: 'Biaya pengiriman lebih hemat' },
    { icon: Clock, text: 'Pengiriman lebih cepat' },
    { icon: MapPin, text: 'Dapat dilacak secara real-time' },
    { icon: Shield, text: 'Asuransi barang' },
    { icon: Headphones, text: 'Dukungan pelanggan 24/7' }
  ];

  const steps = [
    { number: '01', text: 'Daftarkan barang yang ingin dikirim' },
    { number: '02', text: 'Pilih traveler yang tersedia' },
    { number: '03', text: 'Lakukan pembayaran' },
    { number: '04', text: 'Serahkan barang kepada traveler' },
    { number: '05', text: 'Terima barang di tujuan' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-primary/10 rounded-full blur-3xl"></div>
      </div>

      <div className="container-custom section-padding relative z-10">
        <div className="max-w-6xl mx-auto">
          {/* Header Section */}
          <div className="text-center mb-12">
            <div className="flex justify-center mb-6">
              <div className="relative">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shadow-lg shadow-primary/25 transform hover:scale-105 transition-transform duration-300">
                  <Package className="w-10 h-10 text-primary-foreground" />
                </div>
                <div className="absolute -inset-1 bg-gradient-to-r from-primary/20 to-primary/10 rounded-2xl blur-lg -z-10"></div>
              </div>
            </div>
            
            <h1 className="text-3xl md:text-3xl font-bold mb-4 bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text text-transparent">
              Kirim Barang
            </h1>
            
            <p className="text-lg md:text-xl text-foreground/70 max-w-3xl mx-auto leading-relaxed">
              Kirim barang dengan mudah dan aman melalui platform NitipBarang. Kami menghubungkan Anda dengan traveler yang akan membawa barang Anda ke tujuan.
            </p>
          </div>
          
          {/* Cards Grid */}
          <div className="grid md:grid-cols-2 gap-8 mb-12">
            {/* Cara Kerja Card */}
            <div className="group relative">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-primary/20 to-primary/10 rounded-2xl blur opacity-0 group-hover:opacity-75 transition duration-500"></div>
              <div className="relative bg-card/50 backdrop-blur-sm p-8 rounded-2xl border border-border/50 hover:border-primary/30 transition-all duration-300 hover:shadow-2xl hover:shadow-primary/10 hover:-translate-y-1">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center">
                    <UserCheck className="w-6 h-6 text-primary" />
                  </div>
                  <h2 className="text-2xl font-bold">Cara Kerja</h2>
                </div>
                
                <div className="space-y-4">
                  {steps.map((step, index) => (
                    <div key={index} className="flex items-start gap-4 group/item">
                      <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center text-sm font-bold text-primary group-hover/item:scale-110 transition-transform">
                        {step.number}
                      </div>
                      <p className="text-foreground/80 pt-2 group-hover/item:text-foreground transition-colors">
                        {step.text}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            
            {/* Keuntungan Card */}
            <div className="group relative">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-primary/20 to-primary/10 rounded-2xl blur opacity-0 group-hover:opacity-75 transition duration-500"></div>
              <div className="relative bg-card/50 backdrop-blur-sm p-8 rounded-2xl border border-border/50 hover:border-primary/30 transition-all duration-300 hover:shadow-2xl hover:shadow-primary/10 hover:-translate-y-1">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center">
                    <Zap className="w-6 h-6 text-primary" />
                  </div>
                  <h2 className="text-2xl font-bold">Keuntungan</h2>
                </div>
                
                <div className="space-y-4">
                  {features.map((feature, index) => (
                    <div key={index} className="flex items-center gap-3 group/item">
                      <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center group-hover/item:scale-110 transition-transform">
                        <feature.icon className="w-4 h-4 text-primary" />
                      </div>
                      <p className="text-foreground/80 group-hover/item:text-foreground transition-colors">
                        {feature.text}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
          
          {/* Stats Section */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
            {[
              { number: '10K+', label: 'Pengiriman' },
              { number: '500+', label: 'Traveler' },
              { number: '98%', label: 'Kepuasan' },
              { number: '24/7', label: 'Support' }
            ].map((stat, index) => (
              <div key={index} className="text-center group">
                <div className="w-16 h-16 mx-auto mb-3 rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <span className="text-2xl font-bold text-primary">{stat.number}</span>
                </div>
                <p className="text-sm text-foreground/60">{stat.label}</p>
              </div>
            ))}
          </div>
          
          {/* CTA Button */}
          <div className="flex justify-center">
            <Link 
              to="/send-package" 
              className="group relative inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-primary to-primary/90 text-primary-foreground rounded-xl font-semibold text-lg shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transform hover:-translate-y-0.5 transition-all duration-300 overflow-hidden"
            >
              <span className="relative z-10">Mulai Kirim Barang</span>
              <ArrowRight className="w-5 h-5 relative z-10 group-hover:translate-x-1 transition-transform" />
              <div className="absolute inset-0 bg-gradient-to-r from-primary/90 to-primary opacity-0 group-hover:opacity-100 transition-opacity"></div>
            </Link>
          </div>

          {/* Additional Info */}
          <div className="mt-16 text-center">
            <p className="text-foreground/60 text-sm">
              Bergabung dengan ribuan pengguna yang telah mempercayakan pengiriman barang mereka kepada kami
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default KirimBarang;