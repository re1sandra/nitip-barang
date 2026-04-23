// src/pages/KirimBarangPage.tsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Package, Users, MapPin, Clock, Shield, Truck, CheckCircle, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

const KirimBarangPage = () => {
  const navigate = useNavigate();

  const handleStartOrder = () => {
    navigate("/send-package"); // Arahkan ke halaman form
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-secondary/5 via-transparent to-primary/5">
      <div className="container-custom section-padding py-16">
        <Button variant="ghost" className="mb-8" onClick={() => navigate("/")}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Kembali
        </Button>

        <div className="grid lg:grid-cols-2 gap-12 items-center max-w-6xl mx-auto">
          {/* Left Content */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-8"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/10 text-secondary font-medium text-sm">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              Solusi Cepat dan Aman
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-black leading-tight">
              Kirim Barang dengan <span className="text-gradient">Traveler Terpercaya</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-lg">
              Kirim barang pribadi Anda bersama traveler yang sedang dalam perjalanan. 
              Lebih hemat, cepat sampai, dan aman terjamin tanpa perlu khawatir biaya ongkir kirim yang mahal.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button size="lg" className="btn-secondary-gradient border-0 gap-2 text-base" onClick={handleStartOrder}>
                <Truck className="w-5 h-5" />
                Kirim Barang Sekarang
              </Button>
              <Button size="lg" variant="outline" className="gap-2 text-base" onClick={() => navigate("/become-partner")}>
                Jadi Mitra Traveler
              </Button>
            </div>
            
            {/* Stats */}
            <div className="grid grid-cols-3 gap-6 pt-8 border-t">
              <div className="text-center">
                <Users className="w-5 h-5 text-primary mb-2 mx-auto sm:mx-0" />
                <div className="text-2xl font-bold text-foreground">10,000+</div>
                <div className="text-sm text-muted-foreground">Pengguna Aktif</div>
              </div>
              <div className="text-center">
                <MapPin className="w-5 h-5 text-primary mb-2 mx-auto sm:mx-0" />
                <div className="text-2xl font-bold text-foreground">50+</div>
                <div className="text-sm text-muted-foreground">Kota Terjangkau</div>
              </div>
              <div className="text-center">
                <Package className="w-5 h-5 text-primary mb-2 mx-auto sm:mx-0" />
                <div className="text-2xl font-bold text-foreground">25,000+</div>
                <div className="text-sm text-muted-foreground">Barang Terkirim</div>
              </div>
            </div>
          </motion.div>

          {/* Right Content - Illustration & Benefits */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative hidden lg:block"
          >
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-secondary/20 to-primary/20 rounded-3xl blur-2xl" />
              <img
                src="/hero-illustration.png"
                alt="NitipBarang Illustration"
                className="relative w-full h-auto animate-float"
              />
            </div>
          </motion.div>
        </div>
      </div>

      {/* How It Works Section */}
      <section className="section-padding">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-2xl mx-auto mb-16"
          >
            <span className="text-secondary font-black text-sm uppercase tracking-wider">Cara Kerja</span>
            <h2 className="text-3xl md:text-4xl font-black mt-3 mb-4">
              Kirim Barang dalam 4 Langkah Mudah
            </h2>
            <p className="text-muted-foreground">
              Proses pengiriman yang simpel dan transparan dari awal hingga barang sampai
            </p>
          </motion.div>

          <div className="relative">
            <div className="hidden lg:block absolute top-24 left-0 right-0 h-0.5 bg-gradient-to-r from-primary via-secondary to-primary opacity-20" />
            <div className="grid md:grid-cols-3 lg:grid-cols-5 gap-8">
              {[
                { icon: Package, title: "Pesan Layanan", number: "01", description: "Pilih rute dan jenis barang yang ingin Anda kirim." },
                { icon: Users, title: "Pilih Traveler", number: "02", description: "Temukan traveler yang sesuai dengan jadwal dan rute Anda." },
                { icon: Package, title: "Titip Barang", number: "03", description: "Serahkan barang Anda ke traveler yang akan berangkat." },
                { icon: MapPin, title: "Diambil di Mitra Pos", number: "04", description: "Barang tiba di mitra pos, ambil dengan mudah dan aman." },
              ].map((step, index) => (
                <div key={step.title} className="relative text-center">
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 text-6xl font-black text-primary/5">
                    {step.number}
                  </div>
                  <div className="relative z-10">
                    <div className="w-16 h-16 rounded-2xl bg-card border-2 border-primary/20 flex items-center justify-center mx-auto mb-4 shadow-lg">
                      <step.icon className="w-7 h-7 text-primary" />
                    </div>
                    <h4 className="font-bold text-lg">{step.title}</h4>
                    <p className="text-sm text-muted-foreground">{step.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="section-padding bg-muted/30">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-2xl mx-auto mb-16"
          >
            <span className="text-primary font-black text-sm uppercase tracking-wider">Keuntungan</span>
            <h2 className="text-3xl md:text-4xl font-black mt-3 mb-4">
              Mengapa Menggunakan Layanan Kami?
            </h2>
            <p className="text-muted-foreground">
              Nikmati berbagai keuntungan yang tidak akan Anda dapatkan pada jasa pengiriman konvensional.
            </p>
          </motion.div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Shield,
                title: "Lebih Hemat",
                description: "Biaya pengiriman hingga 70% lebih murah dibandingkan dengan jasa ekspedisi konvensional.",
              },
              {
                icon: Clock,
                title: "Lebih Cepat",
                description: "Tidak perlu menunggu lama, barang langsung dibawa oleh traveler yang sedang dalam perjalanan.",
              },
              {
                icon: Users,
                title: "Aman & Terpercaya",
                description: "Semua traveler terverifikasi dan sistem escrow menjamin keamanan barang Anda.",
              },
            ].map((benefit, index) => (
              <motion.div
                key={benefit.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="text-center"
              >
                <div className="w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto mb-6">
                  <benefit.icon className="w-8 h-8" />
                </div>
                <h4 className="font-bold text-xl mb-2">{benefit.title}</h4>
                <p className="text-sm text-muted-foreground">{benefit.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default KirimBarangPage;