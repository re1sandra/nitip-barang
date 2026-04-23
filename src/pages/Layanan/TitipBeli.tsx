import React from 'react';
import { ShoppingCart, ArrowRight, Search, Star, Globe, CreditCard, Package, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';

const titipbeli = () => {
  const categories = [
    { name: 'Elektronik & Gadget', icon: '📱' },
    { name: 'Fashion & Aksesoris', icon: '👗' },
    { name: 'Kosmetik & Perawatan', icon: '💄' },
    { name: 'Makanan & Minuman', icon: '🍔' },
    { name: 'Buku & Alat Tulis', icon: '📚' }
  ];

  const steps = [
    { number: '01', text: 'Cari barang yang ingin dibeli' },
    { number: '02', text: 'Ajukan permintaan titip beli' },
    { number: '03', text: 'Pilih traveler yang akan membeli' },
    { number: '04', text: 'Lakukan pembayaran' },
    { number: '05', text: 'Terima barang yang dibeli' }
  ];

  const benefits = [
    { icon: Globe, text: 'Akses ke produk internasional' },
    { icon: CreditCard, text: 'Pembayaran aman dan terjamin' },
    { icon: Package, text: 'Packing yang aman dan rapi' },
    { icon: TrendingUp, text: 'Harga lebih kompetitif' }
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
                  <ShoppingCart className="w-10 h-10 text-primary-foreground" />
                </div>
                <div className="absolute -inset-1 bg-gradient-to-r from-primary/20 to-primary/10 rounded-2xl blur-lg -z-10"></div>
              </div>
            </div>
            
            <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text text-transparent">
              Titip Beli
            </h1>
            
            <p className="text-lg md:text-xl text-foreground/70 max-w-3xl mx-auto leading-relaxed">
              Ingin membeli barang dari luar negeri? Gunakan layanan titip beli kami untuk mendapatkan barang impian Anda dengan mudah dan aman.
            </p>
          </div>
          
          {/* Stats Section */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
            {[
              { number: '15K+', label: 'Produk Dititip' },
              { number: '800+', label: 'Traveler' },
              { number: '25+', label: 'Negara' },
              { number: '99%', label: 'Kepuasan' }
            ].map((stat, index) => (
              <div key={index} className="text-center group">
                <div className="w-16 h-16 mx-auto mb-3 rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <span className="text-2xl font-bold text-primary">{stat.number}</span>
                </div>
                <p className="text-sm text-foreground/60">{stat.label}</p>
              </div>
            ))}
          </div>
          
          {/* Cards Grid */}
          <div className="grid md:grid-cols-2 gap-8 mb-12">
            {/* Cara Kerja Card */}
            <div className="group relative">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-primary/20 to-primary/10 rounded-2xl blur opacity-0 group-hover:opacity-75 transition duration-500"></div>
              <div className="relative bg-card/50 backdrop-blur-sm p-8 rounded-2xl border border-border/50 hover:border-primary/30 transition-all duration-300 hover:shadow-2xl hover:shadow-primary/10 hover:-translate-y-1">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center">
                    <Search className="w-6 h-6 text-primary" />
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
            
            {/* Kategori Populer Card */}
            <div className="group relative">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-primary/20 to-primary/10 rounded-2xl blur opacity-0 group-hover:opacity-75 transition duration-500"></div>
              <div className="relative bg-card/50 backdrop-blur-sm p-8 rounded-2xl border border-border/50 hover:border-primary/30 transition-all duration-300 hover:shadow-2xl hover:shadow-primary/10 hover:-translate-y-1">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center">
                    <Star className="w-6 h-6 text-primary" />
                  </div>
                  <h2 className="text-2xl font-bold">Kategori Populer</h2>
                </div>
                
                <div className="space-y-3">
                  {categories.map((category, index) => (
                    <div key={index} className="flex items-center gap-3 p-3 rounded-lg hover:bg-primary/5 transition-colors group/item">
                      <span className="text-2xl group-hover/item:scale-110 transition-transform">{category.icon}</span>
                      <p className="text-foreground/80 group-hover/item:text-foreground transition-colors">
                        {category.name}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
          
          {/* Benefits Section */}
          <div className="bg-card/30 backdrop-blur-sm p-8 rounded-2xl border border-border/50 mb-12">
            <h2 className="text-2xl font-bold text-center mb-6">Mengapa Memilih Titip Beli Kami?</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {benefits.map((benefit, index) => (
                <div key={index} className="text-center group">
                  <div className="w-16 h-16 mx-auto mb-3 rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <benefit.icon className="w-8 h-8 text-primary" />
                  </div>
                  <p className="text-foreground/80 group-hover:text-foreground transition-colors">
                    {benefit.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
          
          {/* CTA Button */}
          <div className="flex justify-center">
            <Link 
              to="/titip-beli" 
              className="group relative inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-primary to-primary/90 text-primary-foreground rounded-xl font-semibold text-lg shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transform hover:-translate-y-0.5 transition-all duration-300 overflow-hidden"
            >
              <span className="relative z-10">Ajukan Titip Beli</span>
              <ArrowRight className="w-5 h-5 relative z-10 group-hover:translate-x-1 transition-transform" />
              <div className="absolute inset-0 bg-gradient-to-r from-primary/90 to-primary opacity-0 group-hover:opacity-100 transition-opacity"></div>
            </Link>
          </div>

          {/* Additional Info */}
          <div className="mt-16 text-center">
            <p className="text-foreground/60 text-sm">
              Bergabung dengan ribuan pelanggan yang telah puas menggunakan layanan titip beli kami
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default titipbeli;