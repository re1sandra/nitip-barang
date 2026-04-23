import React, { useState } from 'react';
import { Search, Package, MapPin, Clock, CheckCircle, Truck, Home } from 'lucide-react';

const Tracking = () => {
  const [trackingNumber, setTrackingNumber] = useState('');
  const [searched, setSearched] = useState(false);
  
  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (trackingNumber.trim()) {
      setSearched(true);
    }
  };

  const trackingSteps = [
    { icon: Package, title: 'Barang telah diserahkan', time: '28 Januari 2026, 10:30 WIB', location: 'Jakarta Pusat', completed: true },
    { icon: Truck, title: 'Barang dalam perjalanan', time: '28 Januari 2026, 14:15 WIB', location: 'Jakarta - Surabaya', completed: true },
    { icon: MapPin, title: 'Barang tiba di kota tujuan', time: '29 Januari 2026, 08:00 WIB', location: 'Surabaya', completed: false },
    { icon: Home, title: 'Barang dikirim ke alamat', time: 'Estimasi 29 Januari 2026, 10:00 WIB', location: 'Surabaya', completed: false }
  ];
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-primary/10 rounded-full blur-3xl"></div>
      </div>

      <div className="container-custom section-padding relative z-10">
        <div className="max-w-4xl mx-auto">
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
            
            <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text text-transparent">
              Tracking
            </h1>
            
            <p className="text-lg md:text-xl text-foreground/70 max-w-3xl mx-auto leading-relaxed">
              Lacak status pengiriman barang Anda secara real-time dengan nomor resi yang telah diberikan.
            </p>
          </div>
          
          {/* Search Form */}
          <div className="group relative mb-12">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-primary/20 to-primary/10 rounded-2xl blur opacity-0 group-hover:opacity-75 transition duration-500"></div>
            <div className="relative bg-card/50 backdrop-blur-sm p-8 rounded-2xl border border-border/50 hover:border-primary/30 transition-all duration-300">
              <form onSubmit={handleSearch} className="flex gap-3">
                <input
                  type="text"
                  placeholder="Masukkan nomor resi"
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                  className="flex-1 px-4 py-3 rounded-lg border border-border bg-background/80 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                />
                <button
                  type="submit"
                  className="bg-gradient-to-r from-primary to-primary/90 text-primary-foreground px-6 py-3 rounded-lg font-medium flex items-center gap-2 hover:shadow-lg hover:shadow-primary/25 transform hover:-translate-y-0.5 transition-all duration-300"
                >
                  <Search className="w-5 h-5" />
                  Cari
                </button>
              </form>
            </div>
          </div>
          
          {searched && (
            <div className="space-y-8">
              {/* Tracking Progress */}
              <div className="group relative">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-primary/20 to-primary/10 rounded-2xl blur opacity-0 group-hover:opacity-75 transition duration-500"></div>
                <div className="relative bg-card/50 backdrop-blur-sm p-8 rounded-2xl border border-border/50 hover:border-primary/30 transition-all duration-300">
                  <h2 className="text-2xl font-bold mb-6">Status Pengiriman</h2>
                  
                  <div className="relative">
                    {/* Progress Line */}
                    <div className="absolute left-5 top-8 bottom-8 w-0.5 bg-border"></div>
                    <div className="absolute left-5 top-8 w-0.5 bg-primary/50" style={{height: '50%'}}></div>
                    
                    {/* Tracking Steps */}
                    <div className="space-y-6">
                      {trackingSteps.map((step, index) => (
                        <div key={index} className="flex gap-4 relative">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 z-10 transition-all duration-300 ${
                            step.completed 
                              ? 'bg-gradient-to-br from-primary to-primary/80 shadow-lg shadow-primary/25' 
                              : 'bg-card border-2 border-border'
                          }`}>
                            <step.icon className={`w-5 h-5 ${step.completed ? 'text-primary-foreground' : 'text-foreground/60'}`} />
                          </div>
                          <div className={`pb-6 ${step.completed ? 'opacity-100' : 'opacity-60'}`}>
                            <p className="font-semibold text-lg">{step.title}</p>
                            <p className="text-sm text-foreground/60">{step.time}</p>
                            <p className="text-foreground/80">{step.location}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Details Grid */}
              <div className="grid md:grid-cols-2 gap-8">
                {/* Sender Info */}
                <div className="group relative">
                  <div className="absolute -inset-0.5 bg-gradient-to-r from-primary/20 to-primary/10 rounded-2xl blur opacity-0 group-hover:opacity-75 transition duration-500"></div>
                  <div className="relative bg-card/50 backdrop-blur-sm p-6 rounded-2xl border border-border/50 hover:border-primary/30 transition-all duration-300">
                    <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center">
                        <Package className="w-4 h-4 text-primary" />
                      </div>
                      Informasi Pengirim
                    </h3>
                    <div className="space-y-3">
                      <div className="flex items-start gap-3">
                        <span className="text-foreground/60 w-20">Nama:</span>
                        <span className="font-medium">Ahmad Rizki</span>
                      </div>
                      <div className="flex items-start gap-3">
                        <span className="text-foreground/60 w-20">Telepon:</span>
                        <span className="font-medium">+62 812 3456 7890</span>
                      </div>
                      <div className="flex items-start gap-3">
                        <span className="text-foreground/60 w-20">Alamat:</span>
                        <span className="font-medium">Jl. Sudirman No. 123, Jakarta Pusat</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Receiver Info */}
                <div className="group relative">
                  <div className="absolute -inset-0.5 bg-gradient-to-r from-primary/20 to-primary/10 rounded-2xl blur opacity-0 group-hover:opacity-75 transition duration-500"></div>
                  <div className="relative bg-card/50 backdrop-blur-sm p-6 rounded-2xl border border-border/50 hover:border-primary/30 transition-all duration-300">
                    <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center">
                        <Home className="w-4 h-4 text-primary" />
                      </div>
                      Informasi Penerima
                    </h3>
                    <div className="space-y-3">
                      <div className="flex items-start gap-3">
                        <span className="text-foreground/60 w-20">Nama:</span>
                        <span className="font-medium">Siti Nurhaliza</span>
                      </div>
                      <div className="flex items-start gap-3">
                        <span className="text-foreground/60 w-20">Telepon:</span>
                        <span className="font-medium">+62 813 9876 5432</span>
                      </div>
                      <div className="flex items-start gap-3">
                        <span className="text-foreground/60 w-20">Alamat:</span>
                        <span className="font-medium">Jl. Gajah Mada No. 456, Surabaya</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Package Info */}
              <div className="group relative">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-primary/20 to-primary/10 rounded-2xl blur opacity-0 group-hover:opacity-75 transition duration-500"></div>
                <div className="relative bg-card/50 backdrop-blur-sm p-6 rounded-2xl border border-border/50 hover:border-primary/30 transition-all duration-300">
                  <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center">
                      <Package className="w-4 h-4 text-primary" />
                    </div>
                    Informasi Barang
                  </h3>
                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="bg-background/50 p-4 rounded-lg">
                      <p className="text-foreground/60 text-sm mb-1">Jenis</p>
                      <p className="font-semibold">Elektronik</p>
                    </div>
                    <div className="bg-background/50 p-4 rounded-lg">
                      <p className="text-foreground/60 text-sm mb-1">Berat</p>
                      <p className="font-semibold">2.5 kg</p>
                    </div>
                    <div className="bg-background/50 p-4 rounded-lg">
                      <p className="text-foreground/60 text-sm mb-1">Nomor Resi</p>
                      <p className="font-semibold">{trackingNumber}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Tracking;