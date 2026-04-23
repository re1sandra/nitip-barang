import React from 'react';
import { Zap, Clock, Shield, ArrowRight, CheckCircle, TrendingUp, Package } from 'lucide-react';
import { Link } from 'react-router-dom';

const ExpressService = () => {
  const features = [
    { 
      icon: Clock, 
      title: 'Pengiriman 24 Jam', 
      description: 'Barang Anda akan tiba dalam 24 jam untuk tujuan domestik',
      color: 'from-blue-500/20 to-blue-500/5'
    },
    { 
      icon: Shield, 
      title: 'Asuransi Penuh', 
      description: 'Semua barang Express Service terlindungi asuransi penuh',
      color: 'from-green-500/20 to-green-500/5'
    },
    { 
      icon: Zap, 
      title: 'Prioritas Khusus', 
      description: 'Barang Anda mendapatkan prioritas khusus dalam pengiriman',
      color: 'from-purple-500/20 to-purple-500/5'
    }
  ];

  const pricing = [
    { destination: 'Jakarta - Surabaya', weight: '1-5 kg', time: '24 Jam', price: 'Rp 150.000' },
    { destination: 'Jakarta - Medan', weight: '1-5 kg', time: '24 Jam', price: 'Rp 200.000' },
    { destination: 'Jakarta - Bali', weight: '1-5 kg', time: '24 Jam', price: 'Rp 175.000' }
  ];

  const benefits = [
    { icon: CheckCircle, text: 'Tidak ada biaya tambahan' },
    { icon: CheckCircle, text: 'Tracking real-time 24/7' },
    { icon: CheckCircle, text: 'Gratis pickup untuk area tertentu' },
    { icon: CheckCircle, text: 'Garansi uang kembali jika terlambat' }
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
                  <Zap className="w-10 h-10 text-primary-foreground" />
                </div>
                <div className="absolute -inset-1 bg-gradient-to-r from-primary/20 to-primary/10 rounded-2xl blur-lg -z-10"></div>
              </div>
            </div>
            
            <h1 className="text-2xl md:text-1xl font-bold mb-4 bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text text-transparent">
              Express Service
            </h1>
            
            <p className="text-lg md:text-xl text-foreground/70 max-w-3xl mx-auto leading-relaxed">
              Butuh pengiriman barang dengan cepat? Express Service kami menawarkan pengiriman tercepat dengan prioritas khusus untuk barang Anda.
            </p>
          </div>
          
          {/* Stats Section */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
            {[
              { number: '98%', label: 'Tepat Waktu' },
              { number: '24', label: 'Jam Pengiriman' },
              { number: '50+', label: 'Kota Tercakup' },
              { number: '5K+', label: 'Pengiriman/Hari' }
            ].map((stat, index) => (
              <div key={index} className="text-center group">
                <div className="w-16 h-16 mx-auto mb-3 rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <span className="text-2xl font-bold text-primary">{stat.number}</span>
                </div>
                <p className="text-sm text-foreground/60">{stat.label}</p>
              </div>
            ))}
          </div>
          
          {/* Features Grid */}
          <div className="grid md:grid-cols-3 gap-8 mb-12">
            {features.map((feature, index) => (
              <div key={index} className="group relative">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-primary/20 to-primary/10 rounded-2xl blur opacity-0 group-hover:opacity-75 transition duration-500"></div>
                <div className="relative bg-card/50 backdrop-blur-sm p-8 rounded-2xl border border-border/50 hover:border-primary/30 transition-all duration-300 hover:shadow-2xl hover:shadow-primary/10 hover:-translate-y-1 flex flex-col items-center text-center">
                  <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                    <feature.icon className="w-8 h-8 text-primary" />
                  </div>
                  <h2 className="text-xl font-semibold mb-3">{feature.title}</h2>
                  <p className="text-foreground/80">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
          
          {/* Pricing Table */}
          <div className="group relative mb-12">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-primary/20 to-primary/10 rounded-2xl blur opacity-0 group-hover:opacity-75 transition duration-500"></div>
            <div className="relative bg-card/50 backdrop-blur-sm p-8 rounded-2xl border border-border/50 hover:border-primary/30 transition-all duration-300">
              <h2 className="text-2xl font-bold mb-6 text-center">Harga Express Service</h2>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="pb-3 text-left">Tujuan</th>
                      <th className="pb-3 text-left">Berat (kg)</th>
                      <th className="pb-3 text-left">Estimasi Waktu</th>
                      <th className="pb-3 text-left">Harga</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pricing.map((item, index) => (
                      <tr key={index} className="border-b border-border hover:bg-primary/5 transition-colors">
                        <td className="py-4 font-medium">{item.destination}</td>
                        <td className="py-4">{item.weight}</td>
                        <td className="py-4">
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-primary/10 text-primary text-sm">
                            <Clock className="w-3 h-3" />
                            {item.time}
                          </span>
                        </td>
                        <td className="py-4 font-semibold text-primary">{item.price}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
          
          {/* Benefits Section */}
          <div className="bg-card/30 backdrop-blur-sm p-8 rounded-2xl border border-border/50 mb-12">
            <h2 className="text-2xl font-bold text-center mb-6">Keuntungan Tambahan</h2>
            <div className="grid md:grid-cols-2 gap-4">
              {benefits.map((benefit, index) => (
                <div key={index} className="flex items-center gap-3 p-3 rounded-lg hover:bg-primary/5 transition-colors group/item">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center group-hover/item:scale-110 transition-transform">
                    <benefit.icon className="w-5 h-5 text-primary" />
                  </div>
                  <p className="text-foreground/80 group-hover/item:text-foreground transition-colors">
                    {benefit.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
          
          {/* CTA Button */}
          <div className="flex justify-center">
            <Link 
              to="/express-service/form" 
              className="group relative inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-primary to-primary/90 text-primary-foreground rounded-xl font-semibold text-lg shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transform hover:-translate-y-0.5 transition-all duration-300 overflow-hidden"
            >
              <span className="relative z-10">Gunakan Express Service</span>
              <ArrowRight className="w-5 h-5 relative z-10 group-hover:translate-x-1 transition-transform" />
              <div className="absolute inset-0 bg-gradient-to-r from-primary/90 to-primary opacity-0 group-hover:opacity-100 transition-opacity"></div>
            </Link>
          </div>

          {/* Additional Info */}
          <div className="mt-16 text-center">
            <p className="text-foreground/60 text-sm">
              Dapatkan pengalaman pengiriman tercepat dan teraman dengan Express Service kami
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExpressService;