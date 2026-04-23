import { useState } from "react"; // DITAMBAHKAN
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useAuth } from '@/contexts/AuthContext'; // DITAMBAHKAN
import { ArrowRight, Briefcase, Store, AlertCircle } from "lucide-react";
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

const CTASection = () => {
  const navigate = useNavigate();
  // PERBAIKAN: Ganti `isAuthenticated` dengan `status`
  const { status, user } = useAuth(); // DITAMBAHKAN
  const [alertOpen, setAlertOpen] = useState(false); // DITAMBAHKAN
  const [alertMessage, setAlertMessage] = useState(''); // DITAMBAHKAN

  // FUNGSI BARU: Menangani klik tombol daftar mitra
  const handleRegisterClick = (role: 'traveler' | 'pos') => {
    // PERBAIKAN: Ganti `isAuthenticated` dengan `status === 'authenticated'`
    // Jika user sudah login sebagai mitra, tampilkan notifikasi
    if (status === 'authenticated' && (user?.role === 'traveler' || user?.role === 'pos')) {
      setAlertMessage(`Anda sudah terdaftar sebagai Mitra ${user?.role === 'traveler' ? 'Traveler' : 'Pos'}.`);
      setAlertOpen(true);
      return;
    }

    // Arahkan ke halaman pendaftaran yang sesuai
    if (role === 'traveler') {
      navigate('/register/traveler');
    } else {
      navigate('/register/pos');
    }
  };

  const ctaCards = [
    {
      icon: Briefcase,
      title: "Jadi Mitra Traveler",
      description: "Dapatkan penghasilan tambahan dari perjalanan yang sudah Anda rencanakan. Mudah, fleksibel, dan menguntungkan.",
      features: ["Penghasilan tambahan", "Jadwal fleksibel", "Bonus performa"],
      buttonText: "Daftar Jadi Traveler",
      gradient: "from-primary to-primary/80",
      role: 'traveler' as const, // DITAMBAHKAN
    },
    {
      icon: Store,
      title: "Jadi Mitra Pos",
      description: "Jadikan lokasi usaha Anda sebagai titik penjemputan barang. Komisi untuk setiap transaksi yang berhasil.",
      features: ["Komisi per transaksi", "Traffic tambahan", "Sistem mudah"],
      buttonText: "Daftar Jadi Mitra Pos",
      gradient: "from-secondary to-secondary/80",
      role: 'pos' as const, // DITAMBAHKAN
    },
  ];

  return (
    <section className="section-padding">
      <div className="container-custom">
        <div className="grid md:grid-cols-2 gap-8">
          {ctaCards.map((card, index) => (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${card.gradient} p-8 md:p-10 text-primary-foreground`}
            >
              {/* Background Pattern */}
              <div className="absolute inset-0 opacity-10">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full -translate-y-1/2 translate-x-1/2" />
                <div className="absolute bottom-0 left-0 w-48 h-48 bg-white rounded-full translate-y-1/2 -translate-x-1/2" />
              </div>
              <div className="relative z-10">
                <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center mb-6">
                  <card.icon className="w-7 h-7" />
                </div>
                <h3 className="text-2xl md:text-3xl font-bold mb-3">{card.title}</h3>
                <p className="text-primary-foreground/80 mb-6">{card.description}</p>
                <div className="flex flex-wrap gap-2 mb-8">
                  {card.features.map((feature) => (
                    <span
                      key={feature}
                      className="px-3 py-1 rounded-full bg-white/20 text-sm font-medium"
                    >
                      {feature}
                    </span>
                  ))}
                </div>
                <Button
                  size="lg"
                  className="bg-white text-foreground hover:bg-white/90 gap-2 font-semibold !rounded-lg"
                  onClick={() => handleRegisterClick(card.role)} // DIUBAH: Menggunakan fungsi handleRegisterClick
                >
                  {card.buttonText}
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* DITAMBAHKAN: Popup Notifikasi */}
      <AlertDialog open={alertOpen} onOpenChange={setAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-blue-500" />
              Informasi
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

export default CTASection;