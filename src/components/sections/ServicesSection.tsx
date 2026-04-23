// src/components/sections/ServicesSection.tsx

import { useState } from "react"; // DITAMBAHKAN
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useAuth } from '@/contexts/AuthContext'; // DITAMBAHKAN
import { ShoppingBag, Package, Truck, MapPin, Clock, Shield, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { // DITAMBAHKAN UNTUK POPUP NOTIFIKASI
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const ServicesSection = () => {
  const navigate = useNavigate();
  // PERBAIKAN: Ganti `isAuthenticated` dengan `status`
  const { status, user } = useAuth(); // DITAMBAHKAN
  const [alertOpen, setAlertOpen] = useState(false); // DITAMBAHKAN
  const [alertMessage, setAlertMessage] = useState(''); // DITAMBAHKAN

  // FUNGSI BARU: Menangani klik tombol layanan
  const handleServiceClick = (servicePath: string) => {
    // PERBAIKAN: Ganti `!isAuthenticated` dengan `status !== 'authenticated'`
    // Jika user belum login, arahkan ke login customer
    if (status !== 'authenticated') {
      sessionStorage.setItem('redirectAfterLogin', servicePath);
      navigate('/login/customer');
      return;
    }

    // Jika user bukan customer, tampilkan notifikasi
    if (user?.role !== 'customer') {
      setAlertMessage('Fitur ini khusus untuk Pengguna (Customer). Silakan login sebagai Customer untuk mengaksesnya.');
      setAlertOpen(true);
      return;
    }

    // Jika sudah login sebagai customer, langsung arahkan
    navigate(servicePath);
  };

  const mainServices = [
    {
      icon: ShoppingBag,
      title: "Titip Beli Barang",
      description: "Minta traveler membelikan barang dari kota tujuan. Cocok untuk barang-barang khas daerah.",
      features: ["Oleh-oleh khas", "Barang langka", "Produk lokal"],
      color: "primary",
      path: "/titip-beli",
    },
    {
      icon: Package,
      title: "Kirim Barang",
      description: "Kirim barang Anda bersama traveler yang sedang dalam perjalanan ke kota tujuan.",
      features: ["Dokumen", "Paket kecil", "Barang berharga"],
      color: "secondary",
      path: "/send-package",
    },
  ];

  const features = [
    {
      icon: Truck,
      title: "Pengiriman Fleksibel",
      description: "Pilih traveler sesuai jadwal perjalanan dan kebutuhan Anda",
    },
    {
      icon: MapPin,
      title: "Ambil di Mitra Pos",
      description: "Barang diantar ke mitra pos terdekat, tidak perlu tunggu di rumah",
    },
    {
      icon: Clock,
      title: "Lebih Cepat",
      description: "Pengiriman langsung tanpa transit warehouse yang lama",
    },
    {
      icon: Shield,
      title: "Aman & Terjamin",
      description: "Semua mitra terverifikasi dengan jaminan keamanan barang",
    },
  ];

  return (
    <section id="services" className="section-padding bg-muted/30">
      <div className="container-custom">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center max-w-2xl mx-auto mb-16"
        >
          <span className="text-primary font-semibold text-sm uppercase tracking-wider">Layanan Kami</span>
          <h2 className="text-3xl md:text-4xl font-bold mt-3 mb-4">
            Pilih Layanan Sesuai Kebutuhan
          </h2>
          <p className="text-muted-foreground">
            Dua pilihan layanan yang memudahkan pengiriman dan pembelian barang antar kota
          </p>
        </motion.div>
        
        {/* Main Services */}
        <div className="grid md:grid-cols-2 gap-8 mb-16">
          {mainServices.map((service, index) => (
            <motion.div
              key={service.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="card-elevated p-8 group"
            >
              <div
                className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-6 ${
                  service.color === "primary"
                    ? "bg-primary/10 text-primary"
                    : "bg-secondary/20 text-secondary"
                } group-hover:scale-110 transition-transform`}
              >
                <service.icon className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-bold mb-3">{service.title}</h3>
              <p className="text-muted-foreground mb-6">{service.description}</p>
              <div className="flex flex-wrap gap-2 mb-6">
                {service.features.map((feature) => (
                  <span
                    key={feature}
                    className={`px-3 py-1 rounded-full text-sm font-medium ${
                      service.color === "primary"
                        ? "bg-primary/10 text-primary"
                        : "bg-secondary/10 text-secondary"
                    }`}
                  >
                    {feature}
                  </span>
                ))}
              </div>
              <Button
                className={`w-full ${
                  service.color === "primary" 
                  ? "bg-gradient-to-r from-primary to-primary/80" 
                  : "bg-gradient-to-r from-secondary to-secondary/80"
                } border-0`}
                onClick={() => handleServiceClick(service.path)} // DIUBAH: Menggunakan fungsi handleServiceClick
              >
                Pilih Layanan
              </Button>
            </motion.div>
          ))}
        </div>
        
        {/* Features Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="text-center p-6"
            >
              <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mx-auto mb-4">
                <feature.icon className="w-6 h-6" />
              </div>
              <h4 className="font-semibold mb-2">{feature.title}</h4>
              <p className="text-sm text-muted-foreground">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* DITAMBAHKAN: Popup Notifikasi */}
      <AlertDialog open={alertOpen} onOpenChange={setAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-orange-500" />
              Akses Ditolak
            </AlertDialogTitle>
            <AlertDialogDescription>
              {alertMessage}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={() => setAlertOpen(false)}>Mengerti</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
};

export default ServicesSection;