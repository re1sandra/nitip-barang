// src/pages/BecomePartnerPage.tsx
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate, useLocation } from "react-router-dom";
import { ArrowLeft, Users, MapPin, DollarSign, Clock, Shield, Star, Briefcase, Store, ChevronDown, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from '@/contexts/AuthContext';

const BecomePartnerPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth(); // Gunakan status bukan isAuthenticated
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  // Cek apakah ada parameter role dari URL
  useEffect(() => {
    const path = location.pathname;
    // Hanya redirect jika user sudah login dan path-nya spesifik untuk role yang berbeda
    if (user) {
      if (path.includes('/traveler') && user.role !== 'traveler') {
        navigate(`/traveler/dashboard`);
      } else if (path.includes('/pos') && user.role !== 'pos') {
        navigate(`/pos/dashboard`);
      }
    }
    
    // Add class to body to hide footer for this page
    document.body.classList.add('no-footer');
    
    // Clean up when component unmounts
    return () => {
      document.body.classList.remove('no-footer');
    };
  }, [location.pathname, status, user, navigate]);

  const benefits = [
    { icon: DollarSign, title: "Penghasilan Tambahan", description: "Dapatkan uang dari setiap perjalanan yang sudah Anda rencanakan." },
    { icon: Clock, title: "Jadwal Fleksibel", description: "Anda yang mengatur waktu. Tidak ada jam kerja yang ketat." },
    { icon: Shield, title: "Aman & Terpercaya", description: "Sistem transaksi yang aman dan jaminan untuk setiap barang." },
  ];

  const howItWorks = [
    { step: "01", title: "Daftar", description: "Isi formulir pendaftaran singkat dan verifikasi identitas Anda." },
    { step: "02", title: "Terima Tugas", description: "Cari tugas pengiriman yang sesuai dengan rute Anda dan terima." },
    { step: "03", title: "Kirim & Dapatkan Bayaran", description: "Antarkan barang dan terima komisi Anda dengan mudah." },
  ];

  const faqs = [
    { question: "Siapa saja bisa bergabung menjadi Mitra Traveler?", answer: "Siapa saja yang sering bepergian antar kota bisa bergabung, baik untuk keperluan bisnis maupun pribadi, asalkan memiliki identitas yang jelas dan dapat dipercaya." },
    { question: "Bagaimana sistem pembayarannya?", answer: "Pembayaran dilakukan secara aman melalui platform. Komisi akan ditransfer ke rekening Anda setelah barang berhasil diantar dan diterima oleh penerima." },
    { question: "Apa yang terjadi jika barang rusak atau hilang?", answer: "NitipBarang menyediakan asuransi untuk setiap pengiriman. Kami akan memproses klaim Anda sesuai dengan syarat dan ketentuan yang berlaku." },
    { question: "Apakah ada biaya pendaftaran?", answer: "Tidak, pendaftaran untuk menjadi Mitra Traveler atau Mitra Pos adalah gratis 100%." },
  ];

  // Fungsi untuk menangani klik tombol "Daftar Jadi Traveler"
  const handleRegisterTraveler = () => {
    if (status === 'authenticated' && user) {
      if (user.role === 'traveler') {
        // Jika sudah login sebagai traveler, ke dashboard
        navigate('/traveler/dashboard');
      } else {
        // Jika login sebagai role lain, tampilkan pesan
        alert(`Anda sudah login sebagai ${user.role}. Untuk menjadi Mitra Traveler, Anda perlu mendaftar dengan akun terpisah.`);
      }
    } else {
      // Jika belum login, ke halaman register
      navigate('/register/traveler');
    }
  };

  // Fungsi untuk menangani klik tombol "Daftar Jadi Mitra Pos"
  const handleRegisterPos = () => {
    if (status === 'authenticated' && user) {
      if (user.role === 'pos') {
        // Jika sudah login sebagai pos, ke dashboard
        navigate('/pos/dashboard');
      } else {
        // Jika login sebagai role lain, tampilkan pesan
        alert(`Anda sudah login sebagai ${user.role}. Untuk menjadi Mitra Pos, Anda perlu mendaftar dengan akun terpisah.`);
      }
    } else {
      // Jika belum login, ke halaman register
      navigate('/register/pos');
    }
  };

  return (
    <div className="min-h-screen no-footer-page">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-transparent to-secondary/5">
        <div className="container-custom section-padding py-24">
          <Button variant="ghost" className="mb-8" onClick={() => navigate("/")}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Kembali
          </Button>
          
          {/* Tampilkan notifikasi jika user sudah login */}
          {status === 'authenticated' && user && (
            <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-center gap-2">
                <Check className="w-5 h-5 text-blue-600" />
                <span className="text-blue-800">
                  Anda sudah login sebagai <strong>{user.role}</strong>. 
                  {user.role !== 'traveler' && user.role !== 'pos' && 
                    ` Untuk menjadi mitra, Anda perlu mendaftar dengan akun terpisah.`
                  }
                </span>
              </div>
            </div>
          )}
          
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold leading-tight mb-4">
                Wujudkan Perjalanan Anda Jadi <span className="text-gradient">Peluang</span>
              </h1>
              <p className="text-lg text-muted-foreground mb-8">
                Bergabunglah dengan NitipBarang dan jadikan setiap perjalanan Anda lebih bermakna. Dapatkan penghasilan tambahan dengan cara yang fleksibel dan aman.
              </p>
            </motion.div>
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, delay: 0.2 }} className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-3xl blur-2xl"></div>
              <img src="/hero-illustration.png" alt="Partner Illustration" className="relative w-full h-auto" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="section-padding bg-muted/30">
        <div className="container-custom">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-primary font-black text-sm uppercase tracking-wider">Keuntungan</span>
            <h2 className="text-3xl md:text-4xl font-bold mt-3 mb-4">
              Mengapa Bergabung dengan Kami?
            </h2>
            <p className="text-muted-foreground">Nikmati berbagai keuntungan yang tidak akan Anda dapatkan di tempat lain.</p>
          </motion.div>
          <div className="grid md:grid-cols-3 gap-8">
            {benefits.map((benefit, index) => (
              <motion.div key={benefit.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.1 }} className="text-center">
                <div className="w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto mb-6">
                  <benefit.icon className="w-8 h-8" />
                </div>
                <h3 className="font-bold text-xl mb-2">{benefit.title}</h3>
                <p className="text-muted-foreground">{benefit.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="section-padding">
        <div className="container-custom">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-secondary font-black text-sm uppercase tracking-wider">Proses</span>
            <h2 className="text-3xl md:text-4xl font-bold mt-3 mb-4">
              Cara Bergabung Mudah & Cepat
            </h2>
            <p className="text-muted-foreground">Hanya dalam 3 langkah sederhana, Anda bisa menjadi bagian dari kami.</p>
          </motion.div>
          <div className="grid md:grid-cols-3 gap-8">
            {howItWorks.map((step, index) => (
              <motion.div key={step.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.1 }} className="relative text-center">
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 text-6xl font-bold text-primary/5">{step.step}</div>
                <div className="relative z-10 w-16 h-16 rounded-2xl bg-card border-2 border-primary/20 flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <Star className="w-7 h-7 text-primary" />
                </div>
                <h4 className="font-bold text-lg mb-2">{step.title}</h4>
                <p className="text-sm text-muted-foreground">{step.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="section-padding bg-muted/30">
        <div className="container-custom">
          <div className="grid md:grid-cols-2 gap-8">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className={`relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary to-primary/80 p-8 md:p-10 text-primary-foreground`}>
              <div className="absolute inset-0 opacity-10">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full -translate-y-1/2 translate-x-1/2"></div>
                <div className="absolute bottom-0 left-0 w-48 h-48 bg-white rounded-full translate-y-1/2 -translate-x-1/2"></div>
              </div>
              <div className="relative z-10">
                <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center mb-6">
                  <Briefcase className="w-7 h-7" />
                </div>
                <h3 className="text-2xl md:text-3xl font-bold mb-3">
                  Jadi Mitra Traveler
                </h3>
                <p className="text-primary-foreground/80 mb-6">Dapatkan penghasilan tambahan dari perjalanan yang sudah Anda rencanakan. Mudah, fleksibel, dan menguntungkan.</p>
                <Button
                  size="lg"
                  className="bg-white text-foreground hover:bg-white/90 gap-2 font-black"
                  onClick={handleRegisterTraveler}
                  disabled={user?.role === 'traveler'}
                >
                  {status === 'authenticated' && user?.role === 'traveler' 
                    ? 'Anda Sudah Terdaftar' 
                    : 'Daftar Jadi Traveler'
                  }
                </Button>
              </div>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }} className={`relative overflow-hidden rounded-3xl bg-gradient-to-br from-secondary to-secondary/80 p-8 md:p-10 text-primary-foreground`}>
              <div className="absolute inset-0 opacity-10">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full -translate-y-1/2 translate-x-1/2"></div>
                <div className="absolute bottom-0 left-0 w-48 h-48 bg-white rounded-full translate-y-1/2 -translate-x-1/2"></div>
              </div>
              <div className="relative z-10">
                <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center mb-6">
                  <Store className="w-7 h-7" />
                </div>
                <h3 className="text-2xl md:text-3xl font-bold mb-3">
                  Jadi Mitra Pos
                </h3>
                <p className="text-primary-foreground/80 mb-6">Jadikan lokasi usaha Anda sebagai titik penjemputan barang. Komisi untuk setiap transaksi yang berhasil.</p>
                <Button
                  size="lg"
                  className="bg-white text-foreground hover:bg-white/90 gap-2 font-black"
                  onClick={handleRegisterPos}
                  disabled={status === 'authenticated' && user?.role === 'pos'}
                >
                  {status === 'authenticated' && user?.role === 'pos' 
                    ? 'Anda Sudah Terdaftar' 
                    : 'Daftar Jadi Mitra Pos'
                  }
                </Button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="section-padding">
        <div className="container-custom max-w-3xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Pertanyaan yang Sering Diajukan
            </h2>
            <p className="text-muted-foreground">Temukan jawaban untuk pertanyaan umum tentang program mitra kami.</p>
          </motion.div>
          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <motion.div key={index} initial={{ opacity: 0 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.1 }} className="card-elevated">
                <button
                  className="w-full flex justify-between items-center text-left p-6"
                  onClick={() => setExpandedFaq(expandedFaq === index ? null : index)}
                >
                  <span className="font-semibold">{faq.question}</span>
                  <ChevronDown className={`w-5 h-5 transition-transform ${expandedFaq === index ? 'rotate-180' : ''}`} />
                </button>
                {expandedFaq === index && (
                  <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} className="px-6 pb-6 text-muted-foreground">
                    {faq.answer}
                  </motion.div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default BecomePartnerPage;