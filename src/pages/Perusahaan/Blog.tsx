import React from 'react';
import { Calendar, User, ArrowRight, Search } from 'lucide-react';
import { Link } from 'react-router-dom';

const Blog = () => {
  const posts = [
    {
      id: 1,
      title: "Tips Mengirim Barang Elektronik dengan Aman",
      excerpt: "Panduan lengkap untuk mengirim barang elektronik agar tetap aman selama perjalanan.",
      author: "Ahmad Rizki",
      date: "25 Januari 2026",
      category: "Tips",
      image: "https://picsum.photos/seed/electronics/600/400.jpg"
    },
    {
      id: 2,
      title: "Cara Memaksimalkan Penghasilan sebagai Traveler",
      excerpt: "Strategi jitu untuk meningkatkan penghasilan Anda sebagai traveler di platform NitipBarang.",
      author: "Siti Nurhaliza",
      date: "20 Januari 2026",
      category: "Mitra",
      image: "https://picsum.photos/seed/traveler/600/400.jpg"
    },
    {
      id: 3,
      title: "Tren Logistik di Indonesia Tahun 2026",
      excerpt: "Analisis mendalam tentang tren industri logistik yang akan mendominasi di Indonesia tahun ini.",
      author: "Budi Santoso",
      date: "15 Januari 2026",
      category: "Industri",
      image: "https://picsum.photos/seed/logistics/600/400.jpg"
    },
    {
      id: 4,
      title: "Cerita Sukses Mitra NitipBarang: Dari Sampingan Hingga Full-time",
      excerpt: "Inspirasi dari mitra kami yang berhasil mengembangkan karir bersama NitipBarang.",
      author: "Maya Putri",
      date: "10 Januari 2026",
      category: "Mitra",
      image: "https://picsum.photos/seed/success/600/400.jpg"
    },
    {
      id: 5,
      title: "Inovasi Terbaru dari NitipBarang: Fitur Tracking Real-time",
      excerpt: "Kenali lebih dekat fitur terbaru kami yang memungkinkan tracking barang secara real-time.",
      author: "Tim Teknis",
      date: "5 Januari 2026",
      category: "Produk",
      image: "https://picsum.photos/seed/tracking/600/400.jpg"
    },
    {
      id: 6,
      title: "Panduan Packing Barang untuk Pengiriman Jarak Jauh",
      excerpt: "Teknik packing yang benar untuk memastikan barang Anda aman selama pengiriman jarak jauh.",
      author: "Ahmad Rizki",
      date: "1 Januari 2026",
      category: "Tips",
      image: "https://picsum.photos/seed/packing/600/400.jpg"
    }
  ];
  
  const categories = ["Semua", "Tips", "Mitra", "Industri", "Produk"];
  
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="container-custom section-padding">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center">
              <Calendar className="w-7 h-7 text-primary-foreground" />
            </div>
            <h1 className="text-3xl font-bold">Blog</h1>
          </div>
          
          <p className="text-lg text-foreground/80 mb-8">
            Dapatkan informasi terbaru seputar logistik, tips pengiriman, dan cerita inspiratif dari komunitas NitipBarang.
          </p>
          
          <div className="flex flex-col md:flex-row gap-6 mb-8">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-foreground/60" />
                <input
                  type="text"
                  placeholder="Cari artikel..."
                  className="w-full pl-10 pr-4 py-3 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
            
            <div className="flex gap-2 flex-wrap">
              {categories.map((category) => (
                <button
                  key={category}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    category === "Semua"
                      ? "bg-primary text-primary-foreground"
                      : "bg-card border border-border hover:border-primary"
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {posts.map((post) => (
              <div key={post.id} className="bg-card rounded-xl border border-border overflow-hidden hover:border-primary transition-colors">
                <div className="aspect-video overflow-hidden">
                  <img
                    src={post.image}
                    alt={post.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6">
                  <div className="flex items-center gap-2 text-sm text-foreground/60 mb-3">
                    <span className="bg-primary/10 text-primary px-2 py-1 rounded text-xs font-medium">
                      {post.category}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {post.date}
                    </span>
                  </div>
                  
                  <h3 className="font-semibold text-lg mb-2 line-clamp-2">
                    {post.title}
                  </h3>
                  
                  <p className="text-foreground/80 text-sm mb-4 line-clamp-3">
                    {post.excerpt}
                  </p>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm text-foreground/60">
                      <User className="w-4 h-4" />
                      <span>{post.author}</span>
                    </div>
                    
                    <Link
                      to={`/blog/${post.id}`}
                      className="text-primary flex items-center gap-1 text-sm font-medium hover:underline"
                    >
                      Baca Selengkapnya
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="flex justify-center">
            <button className="bg-card border border-border px-6 py-3 rounded-lg font-medium hover:border-primary transition-colors">
              Muat Lebih Banyak
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Blog;