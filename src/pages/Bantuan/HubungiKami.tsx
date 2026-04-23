// src/pages/Bantuan/HubungiKami.tsx

import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, MessageCircle, Clock } from 'lucide-react';
import { Link } from 'react-router-dom'; // Pastikan ini sudah diimpor

const HubungiKami = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  
  // --- PERBAIKAN DI SINI ---
  // Tambahkan tipe React.ChangeEvent<HTMLInputElement>
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };
  
  // --- PERBAIKAN DI SINI ---
  // Tambahkan tipe React.FormEvent<HTMLFormElement>
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    console.log('Form submitted:', formData);
    setFormData({
      name: '',
      email: '',
      subject: '',
      message: ''
    });
    alert('Pesan Anda telah terkirim. Kami akan menghubungi Anda segera.');
  };
  
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="container-custom section-padding">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center">
              <Mail className="w-7 h-7 text-primary-foreground" />
            </div>
            <h1 className="text-3xl font-bold">Hubungi Kami</h1>
          </div>
          
          <p className="text-lg text-foreground/80 mb-8">
            Ada pertanyaan atau membutuhkan bantuan? Tim kami siap membantu Anda. Hubungi kami melalui formulir di bawah ini atau melalui saluran komunikasi lainnya.
          </p>
          
          <div className="grid md:grid-cols-2 gap-8 mb-8">
            <div>
              <h2 className="text-xl font-semibold mb-4">Kirim Pesan</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium mb-2">
                    Nama Lengkap
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                
                <div>
                  <label htmlFor="email" className="block text-sm font-medium mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                
                <div>
                  <label htmlFor="subject" className="block text-sm font-medium mb-2">
                    Subjek
                  </label>
                  <input
                    type="text"
                    id="subject"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                
                <div>
                  <label htmlFor="message" className="block text-sm font-medium mb-2">
                    Pesan
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    required
                    rows={5}
                    className="w-full px-4 py-3 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                  ></textarea>
                </div>
                
                <button
                  type="submit"
                  className="w-full bg-primary text-primary-foreground px-6 py-3 rounded-lg font-medium hover:bg-primary/90 transition-colors flex items-center justify-center gap-2"
                >
                  <Send className="w-5 h-5" />
                  Kirim Pesan
                </button>
              </form>
            </div>
            
            <div>
              <h2 className="text-xl font-semibold mb-4">Informasi Kontak</h2>
              <div className="space-y-4">
                <div className="bg-card p-6 rounded-xl border border-border">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Mail className="w-5 h-5 text-primary" />
                    </div>
                    <h3 className="font-medium">Email</h3>
                  </div>
                  <p className="text-foreground/80">support@nitipbarang.id</p>
                  <p className="text-sm text-foreground/60">Kami akan membalas dalam 24 jam</p>
                </div>
                
                <div className="bg-card p-6 rounded-xl border border-border">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Phone className="w-5 h-5 text-primary" />
                    </div>
                    <h3 className="font-medium">Telepon</h3>
                  </div>
                  <p className="text-foreground/80">+62 812 3456 7890</p>
                  <p className="text-sm text-foreground/60">Senin - Jumat, 09:00 - 18:00 WIB</p>
                </div>
                
                <div className="bg-card p-6 rounded-xl border border-border">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <MapPin className="w-5 h-5 text-primary" />
                    </div>
                    <h3 className="font-medium">Alamat</h3>
                  </div>
                  <p className="text-foreground/80">Jl. Sudirman No. 123</p>
                  <p className="text-foreground/80">Jakarta Pusat, 10110</p>
                  <p className="text-foreground/80">Indonesia</p>
                </div>
              </div>
              
              <div className="mt-6 bg-card p-6 rounded-xl border border-border">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <MessageCircle className="w-5 h-5 text-primary" />
                  </div>
                  <h3 className="font-medium">Live Chat</h3>
                </div>
                <p className="text-foreground/80 mb-4">
                  Dapatkan bantuan langsung dari tim kami melalui live chat
                </p>
                <button className="w-full bg-primary text-primary-foreground px-4 py-2 rounded-lg font-medium hover:bg-primary/90 transition-colors">
                  Mulai Chat
                </button>
              </div>
            </div>
          </div>
          
          <div className="bg-card p-6 rounded-xl border border-border">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary" />
              Jam Operasional
            </h2>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-medium mb-2">Dukungan Pelanggan</h3>
                <p className="text-foreground/80 mb-1">Senin - Jumat: 09:00 - 18:00 WIB</p>
                <p className="text-foreground/80 mb-1">Sabtu: 09:00 - 15:00 WIB</p>
                <p className="text-foreground/80">Minggu & Hari Libur: Tutup</p>
              </div>
              
              <div>
                <h3 className="font-medium mb-2">Live Chat</h3>
                <p className="text-foreground/80 mb-1">Senin - Jumat: 09:00 - 21:00 WIB</p>
                <p className="text-foreground/80 mb-1">Sabtu: 09:00 - 18:00 WIB</p>
                <p className="text-foreground/80">Minggu & Hari Libur: 10:00 - 18:00 WIB</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HubungiKami;