import React, { useState } from 'react';
import { Search, HelpCircle, MessageCircle, FileText, Mail, Phone } from 'lucide-react';

const PusatBantuan = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('semua');
  
  const categories = [
    { id: 'semua', name: 'Semua' },
    { id: 'akun', name: 'Akun' },
    { id: 'pengiriman', name: 'Pengiriman' },
    { id: 'pembayaran', name: 'Pembayaran' },
    { id: 'mitra', name: 'Mitra' }
  ];
  
  const faqs = [
    {
      id: 1,
      category: 'akun',
      question: 'Bagaimana cara mendaftar akun di NitipBarang?',
      answer: 'Untuk mendaftar akun di NitipBarang, klik tombol "Daftar" di halaman utama, isi formulir pendaftaran dengan data yang valid, verifikasi email Anda, dan akun Anda siap digunakan.'
    },
    {
      id: 2,
      category: 'pengiriman',
      question: 'Bagaimana cara melacak status pengiriman barang?',
      answer: 'Anda dapat melacak status pengiriman barang dengan masuk ke akun Anda, klik menu "Tracking", masukkan nomor resi yang diberikan, dan sistem akan menampilkan status terkini dari pengiriman Anda.'
    },
    {
      id: 3,
      category: 'pembayaran',
      question: 'Metode pembayaran apa saja yang tersedia?',
      answer: 'NitipBarang menerima berbagai metode pembayaran, termasuk transfer bank, e-wallet (GoPay, OVO, DANA), kartu kredit/debit, dan pembayaran di mitra pos terdekat.'
    },
    {
      id: 4,
      category: 'mitra',
      question: 'Bagaimana cara menjadi traveler di NitipBarang?',
      answer: 'Untuk menjadi traveler, daftar akun terlebih dahulu, kemudian pilih opsi "Jadi Traveler" di menu profil, lengkapi data diri dan verifikasi identitas, isi jadwal perjalanan Anda, dan Anda siap menerima permintaan titip barang.'
    },
    {
      id: 5,
      category: 'pengiriman',
      question: 'Apa saja barang yang tidak dapat dikirim melalui NitipBarang?',
      answer: 'Barang yang dilarang dikirim melalui NitipBarang meliputi: barang ilegal, narkotika, senjata, bahan peledak, barang berbahaya, hewan hidup, makanan basah, dan barang lainnya yang melanggar hukum atau aturan pengiriman.'
    },
    {
      id: 6,
      category: 'akun',
      question: 'Bagaimana cara mengubah password akun saya?',
      answer: 'Untuk mengubah password, masuk ke akun Anda, klik menu "Profil", pilih "Keamanan", klik "Ubah Password", masukkan password lama dan baru, konfirmasi password baru, dan simpan perubahan.'
    }
  ];
  
  const filteredFaqs = faqs.filter(faq => {
    const matchesSearch = faq.question.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'semua' || faq.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });
  
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="container-custom section-padding">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center">
              <HelpCircle className="w-7 h-7 text-primary-foreground" />
            </div>
            <h1 className="text-3xl font-bold">Pusat Bantuan</h1>
          </div>
          
          <p className="text-lg text-foreground/80 mb-8">
            Temukan jawaban untuk pertanyaan umum tentang NitipBarang atau hubungi tim dukungan kami untuk bantuan lebih lanjut.
          </p>
          
          <div className="bg-card p-6 rounded-xl border border-border mb-8">
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-foreground/60" />
              <input
                type="text"
                placeholder="Cari pertanyaan..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    selectedCategory === category.id
                      ? "bg-primary text-primary-foreground"
                      : "bg-background border border-border hover:border-primary"
                  }`}
                >
                  {category.name}
                </button>
              ))}
            </div>
          </div>
          
          <div className="space-y-4 mb-8">
            {filteredFaqs.map((faq) => (
              <details key={faq.id} className="bg-card p-6 rounded-xl border border-border group">
                <summary className="font-medium cursor-pointer list-none flex items-center justify-between">
                  {faq.question}
                  <span className="transition-transform group-open:rotate-180">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M6 9L12 15L18 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </span>
                </summary>
                <p className="mt-3 text-foreground/80">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
          
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <div className="bg-card p-6 rounded-xl border border-border text-center">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mx-auto mb-3">
                <MessageCircle className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-medium mb-2">Live Chat</h3>
              <p className="text-sm text-foreground/60 mb-4">
                Chat dengan tim dukungan kami
              </p>
              <button className="w-full bg-primary text-primary-foreground px-4 py-2 rounded-lg font-medium hover:bg-primary/90 transition-colors">
                Mulai Chat
              </button>
            </div>
            
            <div className="bg-card p-6 rounded-xl border border-border text-center">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mx-auto mb-3">
                <Mail className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-medium mb-2">Email</h3>
              <p className="text-sm text-foreground/60 mb-4">
                Kirim email kepada kami
              </p>
              <a href="mailto:support@nitipbarang.id" className="w-full bg-primary text-primary-foreground px-4 py-2 rounded-lg font-medium hover:bg-primary/90 transition-colors inline-block text-center">
                Kirim Email
              </a>
            </div>
            
            <div className="bg-card p-6 rounded-xl border border-border text-center">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mx-auto mb-3">
                <Phone className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-medium mb-2">Telepon</h3>
              <p className="text-sm text-foreground/60 mb-4">
                Hubungi kami langsung
              </p>
              <a href="tel:+6281234567890" className="w-full bg-primary text-primary-foreground px-4 py-2 rounded-lg font-medium hover:bg-primary/90 transition-colors inline-block text-center">
                +62 812 3456 7890
              </a>
            </div>
          </div>
          
          <div className="bg-card p-6 rounded-xl border border-border">
            <h2 className="text-xl font-semibold mb-4">Belum Menemukan Jawaban?</h2>
            <p className="text-foreground/80 mb-4">
              Jika Anda tidak menemukan jawaban untuk pertanyaan Anda, jangan ragu untuk menghubungi tim dukungan kami. Kami siap membantu Anda 24/7.
            </p>
            <button className="bg-primary text-primary-foreground px-6 py-3 rounded-lg font-medium hover:bg-primary/90 transition-colors">
              Hubungi Dukungan
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PusatBantuan;