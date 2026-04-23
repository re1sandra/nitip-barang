// src/pages/AddSchedulePage.tsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from '@/contexts/AuthContext';
import { Button } from "@/components/ui/button";
import { ArrowLeft, Calendar, MapPin, Package } from "lucide-react";
import { TravelerService } from "@/services/TravelerService";

const AddSchedulePage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [formData, setFormData] = useState({
    route: "",
    date: "",
    capacity: 5,
    available: 5
  });
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.route || !formData.date) {
      setError("Rute dan tanggal harus diisi");
      return;
    }
    
    setIsLoading(true);
    setError("");
    setSuccessMessage("");

    try {
      await TravelerService.addTripSchedule(user?.id || "", formData);
      setSuccessMessage("Jadwal perjalanan berhasil ditambahkan!");
      
      // Reset form
      setFormData({
        route: "",
        date: "",
        capacity: 5,
        available: 5
      });
    } catch (err: any) {
      setError(err.message || "Gagal menambah jadwal perjalanan");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container-custom section-padding py-16">
      <div className="max-w-md mx-auto">
        <Button 
          variant="ghost" 
          className="mb-6 text-primary hover:bg-primary/10 hover:text-primary-foreground"
          onClick={() => navigate("/traveler/dashboard")}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Kembali ke Dashboard
        </Button>

        <div className="bg-card/80 backdrop-blur-lg rounded-3xl shadow-2xl p-8 border border-border">
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-primary/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Calendar className="w-10 h-10 text-primary" />
            </div>
            <h2 className="text-3xl font-black text-foreground mb-2">Tambah Jadwal Perjalanan</h2>
            <p className="text-muted-foreground">
              Tambahkan jadwal perjalanan Anda untuk ditampilkan di halaman pencarian traveler
            </p>
          </div>

          {error && (
            <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm mb-6">
              {error}
            </div>
          )}

          {successMessage && (
            <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg text-green-600 text-sm mb-6">
              {successMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="relative">
              <MapPin className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
              <input
                type="text"
                name="route"
                value={formData.route}
                onChange={handleInputChange}
                className="w-full pl-12 pr-4 py-4 bg-background/50 border border-border rounded-xl text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                placeholder="Rute (contoh: Jakarta → Surabaya)"
                required
              />
            </div>
            
            <div className="relative">
              <Calendar className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
              <input
                type="date"
                name="date"
                value={formData.date}
                onChange={handleInputChange}
                className="w-full pl-12 pr-4 py-4 bg-background/50 border border-border rounded-xl text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                placeholder="Tanggal Perjalanan"
                required
              />
            </div>
            
            <div className="relative">
              <Package className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
              <input
                type="number"
                name="capacity"
                value={formData.capacity}
                onChange={handleInputChange}
                min="1"
                max="10"
                className="w-full pl-12 pr-4 py-4 bg-background/50 border border-border rounded-xl text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                placeholder="Kapasitas"
                required
              />
            </div>
            
            <Button
              type="submit"
              className="w-full btn-gradient border-0 font-bold py-4 rounded-xl transition-all duration-300 shadow-lg"
              disabled={isLoading}
            >
              {isLoading ? 'Menyimpan...' : 'Tambah Jadwal'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddSchedulePage;