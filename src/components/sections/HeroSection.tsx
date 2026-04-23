import { motion } from "framer-motion";
import { ArrowRight, MapPin, Package, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

const HeroSection = () => {
  const navigate = useNavigate();
  const stats = [
    { icon: Users, value: "10,000+", label: "Pengguna Aktif" },
    { icon: MapPin, value: "50+", label: "Kota Terjangkau" },
    { icon: Package, value: "25,000+", label: "Barang Terkirim" },
  ];
  return (
    <section className="relative min-h-screen flex items-center pt-16 overflow-hidden">
      {/* Background Gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5" />
      <div className="absolute top-20 right-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-secondary/10 rounded-full blur-3xl" />
      <div className="container-custom relative z-10">
        <div className="section-padding">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="space-y-8"
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary font-medium text-sm">
                <span className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
                Sekalian Jalan, Nitip Barang
              </div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold leading-tight">
                Kirim Barang{" "}
                <span className="text-gradient font-black">Lebih Mudah</span> dengan
                Traveler Terpercaya
              </h1>
              <p className="text-lg text-muted-foreground max-w-lg">
                Hubungkan pengiriman barang Anda dengan traveler yang sedang dalam perjalanan. 
                Hemat biaya, cepat sampai, dan aman terjamin.
              </p>
              {/* 4. Tombol dengan fungsi navigate */}
              <div className="flex flex-col sm:flex-row gap-4">
                <Button 
                  size="lg" 
                  className="btn-blue border-0 gap-2 text-base !rounded-lg"
                  onClick={() => navigate("/send-package")} 
                >
                  Kirim Barang Sekarang
                  <ArrowRight className="w-5 h-5" />
                </Button>
                <Button 
                  size="lg" 
                  variant="outline" 
                  className="gap-2 text-base hover:bg-yellow-500 hover:text-white hover:border-yellow-500 transition-all duration-300 !rounded-lg"
                  onClick={() => navigate("/become-partner")} 
                >
                  Jadi Mitra Traveler
                </Button>
              </div>
              {/* Stats */}
              <div className="grid grid-cols-3 gap-6 pt-8 border-t">
                {stats.map((stat) => (
                  <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.3 }}
                    className="text-center sm:text-left"
                  >
                    <stat.icon className="w-5 h-5 text-primary mb-2 mx-auto sm:mx-0" />
                    <div className="text-2xl font-bold text-foreground">{stat.value}</div>
                    <div className="text-sm text-muted-foreground">{stat.label}</div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
            {/* Right Content - Illustration */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative hidden lg:block"
            >
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-3xl blur-2xl" />
                <img
                  src="/hero-illustration.png"
                  alt="NitipBarang Illustration"
                  className="relative w-full h-auto animate-float"
                />
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection