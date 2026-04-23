import { motion } from "framer-motion";
import { Search, UserCheck, Package, MapPin, CheckCircle } from "lucide-react";
const HowItWorksSection = () => {
  const steps = [
    {
      icon: Search,
      title: "Pilih Rute",
      description: "Masukkan kota asal dan tujuan pengiriman barang Anda",
      number: "01",
    },
    {
      icon: UserCheck,
      title: "Pilih Traveler",
      description: "Lihat daftar traveler yang tersedia dan pilih yang sesuai",
      number: "02",
    },
    {
      icon: Package,
      title: "Titip Barang",
      description: "Upload foto dan deskripsi barang, lalu lakukan pembayaran",
      number: "03",
    },
    {
      icon: MapPin,
      title: "Ambil di Mitra Pos",
      description: "Barang tiba di mitra pos, ambil dengan mudah",
      number: "04",
    },
    {
      icon: CheckCircle,
      title: "Selesai",
      description: "Konfirmasi penerimaan dan beri rating untuk traveler",
      number: "05",
    },
  ];
  return (
    <section id="how-it-works" className="section-padding">
      <div className="container-custom">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center max-w-2xl mx-auto mb-16"
        >
          <span className="text-secondary font-semibold text-sm uppercase tracking-wider">
            Cara Kerja
          </span>
          <h2 className="text-3xl md:text-4xl font-bold mt-3 mb-4">
            Mudah dalam 5 Langkah
          </h2>
          <p className="text-muted-foreground">
            Proses pengiriman yang simpel dan transparan dari awal hingga barang sampai
          </p>
        </motion.div>
        {/* Steps */}
        <div className="relative">
          {/* Connection Line */}
          <div className="hidden lg:block absolute top-24 left-0 right-0 h-0.5 bg-gradient-to-r from-primary via-secondary to-primary opacity-20" />
          <div className="grid md:grid-cols-3 lg:grid-cols-5 gap-8">
            {steps.map((step, index) => (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="relative text-center"
              >
                {/* Number Badge */}
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 text-6xl font-black text-primary/5">
                  {step.number}
                </div>
                {/* Icon */}
                <div className="relative z-10 w-16 h-16 rounded-2xl bg-card border-2 border-primary/20 flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <step.icon className="w-7 h-7 text-primary" />
                </div>
                {/* Content */}
                <h4 className="font-bold text-lg mb-2">{step.title}</h4>
                <p className="text-sm text-muted-foreground">{step.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
export default HowItWorksSection;