// src/pages/CheckoutPage.tsx
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TravelerService, Traveler } from '@/services/TravelerService';
import { TravelerRouteService, TravelerRoute } from '@/services/TravelerRouteService';
import { supabase } from '@/lib/supabaseClient'; // Tambahkan import ini
import { ArrowLeft, Package, MapPin, Calendar, User, Star } from 'lucide-react';

const CheckoutPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const travelerId = searchParams.get('traveler');
  const routeId = searchParams.get('route');
  
  const [traveler, setTraveler] = useState<Traveler | null>(null);
  const [route, setRoute] = useState<TravelerRoute | null>(null);
  const [loading, setLoading] = useState(true);
  const [packageWeight, setPackageWeight] = useState(1);
  const [packageDescription, setPackageDescription] = useState('');
  const [senderName, setSenderName] = useState('');
  const [senderPhone, setSenderPhone] = useState('');
  const [receiverName, setReceiverName] = useState('');
  const [receiverPhone, setReceiverPhone] = useState('');
  const [receiverAddress, setReceiverAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [selectedPosId, setSelectedPosId] = useState<string>("");
  const [posPartners, setPosPartners] = useState<any[]>([]);
  const [pricePerKg, setPricePerKg] = useState(10000);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      if (!travelerId) {
        navigate('/send-package');
        return;
      }

      try {
        setLoading(true);
        
        // Ambil data traveler
        const travelerData = await TravelerService.getTravelerById(travelerId);
        setTraveler(travelerData);
        
        // Jika ada routeId, ambil data route
        if (routeId) {
          // Karena getRouteById tidak ada, kita akan mengambil semua routes dan filter
          const routesData = await TravelerRouteService.getAllRoutes();
          const selectedRoute = routesData.find(r => r.id === routeId);
          setRoute(selectedRoute || null);
        }
        
        setLoading(false);
      } catch (error) {
        console.error('Error fetching data:', error);
        setLoading(false);
      }
    };

    fetchData();
  }, [travelerId, routeId, navigate]);

const fetchPosPartners = async () => {
  const { data, error } = await supabase
    .from("pos_partners")
    .select("id, business_name");

  if (!error) {
    setPosPartners(data || []);
  }
};

useEffect(() => {
  fetchPosPartners();
}, []);

    useEffect(() => {
      const fetchPricing = async () => {
        const { data } = await supabase
          .from("weight_pricing")
          .select("price_per_kg")
          .single();

        if (data) {
          setPricePerKg(data.price_per_kg);
        }
      };

      fetchPricing();
    }, []);

const calculatePrice = () => {
  if (!route) return 0;

  // =========================
  // 1. HITUNG BERAT
  // =========================
  const weightFee = packageWeight * pricePerKg;

  let slotFee = 0;
  if (packageWeight <= 2) slotFee = 15000;
  else if (packageWeight <= 5) slotFee = 30000;
  else if (packageWeight <= 10) slotFee = 50000;
  else slotFee = 70000;

  // ambil yang paling mahal
  const baseFee = Math.max(weightFee, slotFee);

  // =========================
  // 2. VEHICLE MULTIPLIER
  // =========================
  const vehicleMultiplier =
    route.vehicle_type === "motor"
      ? 1
      : route.vehicle_type === "mobil"
      ? 1.2
      : route.vehicle_type === "kereta"
      ? 1.1
      : route.vehicle_type === "pesawat"
      ? 1.5
      : 1;

  const routeFee =
    route.from_city === route.to_city ? 5000 : 20000;

  const posFee = 10000;

  const jasaDasar =
    baseFee * vehicleMultiplier + routeFee + posFee;

  const platformFee = jasaDasar * 0.2;

  const total = jasaDasar + platformFee;

  return Math.round(total);
};

const calculateFeeSplit = (totalJasa: number) => {
  return {
    traveler_fee: totalJasa * 0.7,
    pos_fee: totalJasa * 0.1,
    platform_fee: totalJasa * 0.2,
  };
};
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validasi form
    if (!senderName || !senderPhone || !receiverName || !receiverPhone || !receiverAddress) {
      alert('Mohon lengkapi semua field yang diperlukan');
      return;
    }
    
    if (!selectedPosId) {
  alert("Silakan pilih POS Partner");
  return;
}

    // Validasi kapasitas
    if (route && packageWeight > (route.available_kg || 0)) {
      alert(`Berat paket melebihi kapasitas tersedia (${route.available_kg} kg)`);
      return;
    }
    
    const { data: { user } } = await supabase.auth.getUser();

    try {
      setSubmitting(true);

      const totalJasa = calculatePrice();
      const feeSplit = calculateFeeSplit(totalJasa);

      const { data, error } = await supabase
        .from('orders')
      .insert({
        customer_id: user?.id,
        traveler_id: travelerId,
        route_id: routeId,
        pos_partner_id: selectedPosId,

        sender_name: senderName,
        sender_phone: senderPhone,
        recipient_name: receiverName,
        recipient_phone: receiverPhone,
        delivery_address: receiverAddress,

        weight_kg: packageWeight,
        item_description: packageDescription,

        total_amount: totalJasa,
        escrow_amount: totalJasa,

        traveler_fee: feeSplit.traveler_fee,
        pos_fee: feeSplit.pos_fee,
        platform_fee: feeSplit.platform_fee,

        status: "pending_payment"
      })
      .select()
      .single();

      if (error) {
        console.error('Error creating shipment:', error);
        alert('Terjadi kesalahan saat membuat pengiriman. Silakan coba lagi.');
        return;
      }
      
      // Update kapasitas tersedia di route
      if (route) {
        const newAvailableKg = (route.available_kg || 0) - packageWeight;
        await TravelerRouteService.updateRoute(route.id, { 
          available_kg: Math.max(0, newAvailableKg) 
        });
      }
      
      // Arahkan ke halaman konfirmasi atau dashboard
      navigate(`/payment?order_id=${data.id}`);
   } catch (error) {
      console.error(error);
      alert("Terjadi kesalahan");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container-custom section-padding py-16">
        <div className="flex justify-center items-center h-64">
          <p>Memuat data...</p>
        </div>
      </div>
    );
  }

  if (!traveler) {
    return (
      <div className="container-custom section-padding py-16">
        <div className="text-center">
          <p>Traveler tidak ditemukan.</p>
          <Button onClick={() => navigate('/travelers')} className="mt-4">
            Kembali ke Daftar Traveler
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container-custom section-padding py-16">
      <Button variant="ghost" className="mb-6 px-0" onClick={() => navigate(-1)}>
        <ArrowLeft className="w-4 h-4 mr-2" />
        Kembali
      </Button>
      
      <div className="grid md:grid-cols-3 gap-8">
        {/* Form Pengiriman */}
        <div className="md:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Detail Pengiriman</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Info Pengirim */}
                <div>
                  <h3 className="text-lg font-semibold mb-4">Informasi Pengirim</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Nama Lengkap</label>
                      <input
                        type="text"
                        value={senderName}
                        onChange={(e) => setSenderName(e.target.value)}
                        className="w-full p-3 border border-input rounded-md"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Nomor Telepon</label>
                      <input
                        type="tel"
                        value={senderPhone}
                        onChange={(e) => setSenderPhone(e.target.value)}
                        className="w-full p-3 border border-input rounded-md"
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Ganti Separator dengan div border */}
                <div className="border-t pt-6"></div>

                {/* Info Penerima */}
                <div>
                  <h3 className="text-lg font-semibold mb-4">Informasi Penerima</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Nama Lengkap</label>
                      <input
                        type="text"
                        value={receiverName}
                        onChange={(e) => setReceiverName(e.target.value)}
                        className="w-full p-3 border border-input rounded-md"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Nomor Telepon</label>
                      <input
                        type="tel"
                        value={receiverPhone}
                        onChange={(e) => setReceiverPhone(e.target.value)}
                        className="w-full p-3 border border-input rounded-md"
                        required
                      />
                    </div>
                  </div>
                  <div className="mt-4">
                    <label className="block text-sm font-medium mb-2">Alamat Lengkap</label>
                    <textarea
                      value={receiverAddress}
                      onChange={(e) => setReceiverAddress(e.target.value)}
                      className="w-full p-3 border border-input rounded-md"
                      rows={3}
                      required
                    />
                  </div>
                </div>

                {/* Ganti Separator dengan div border */}
                <div className="border-t pt-6"></div>

                {/* Info Paket */}
                <div>
                  <h3 className="text-lg font-semibold mb-4">Informasi Paket</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Berat (kg)</label>
                      <input
                        type="number"
                        min="0.1"
                        step="0.1"
                        value={packageWeight}
                        onChange={(e) => setPackageWeight(parseFloat(e.target.value))}
                        className="w-full p-3 border border-input rounded-md"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Deskripsi Paket</label>
                      <input
                        type="text"
                        value={packageDescription}
                        onChange={(e) => setPackageDescription(e.target.value)}
                        className="w-full p-3 border border-input rounded-md"
                        placeholder="Contoh: Pakaian, makanan kering, dll."
                        required
                      />
                    </div>
                  </div>
                  <div className="mt-4">
                    <label className="block text-sm font-medium mb-2">Catatan Tambahan (opsional)</label>
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full p-3 border border-input rounded-md"
                      rows={3}
                      placeholder="Instruksi khusus untuk traveler..."
                    />
                  </div>
                </div>

                <div>
  <label className="block text-sm font-medium mb-2">
    Pilih POS Partner
  </label>
  <select
  value={selectedPosId}
  onChange={(e) => setSelectedPosId(e.target.value)}
  className="w-full p-3 border border-input rounded-md"
  required
>
  <option value="">-- Pilih POS --</option>
  {posPartners.map((pos) => (
    <option key={pos.id} value={pos.id}>
      {pos.business_name}
    </option>
  ))}
</select>
</div>

                <Button
                  type="submit"
                  className="w-full"
                  disabled={submitting}
                >
                  {submitting ? "Memproses..." : "Buat Pengiriman"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Ringkasan Pesanan */}
        <div>
          <Card className="sticky top-4">
            <CardHeader>
              <CardTitle>Ringkasan Pesanan</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Info Traveler */}
              <div className="flex items-center gap-3">
                <img 
                  src={traveler.photo_url || '/placeholder-avatar.jpg'} 
                  alt={traveler.name} 
                  className="w-12 h-12 rounded-full object-cover" 
                />
                <div>
                  <h4 className="font-semibold">{traveler.name}</h4>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <Star className="w-3 h-3 fill-accent text-accent" />
                    <span>{traveler.rating || 0}</span>
                    <span className="mx-1">·</span>
                    <span>{traveler.trips || 0} trip</span>
                  </div>
                </div>
              </div>

              {/* Info Rute */}
              {route && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-primary" />
                    <span className="text-sm">{route.from_city} → {route.to_city}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-primary" />
                    <span className="text-sm">{new Date(route.travel_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                  </div>
                </div>
              )}

              {/* Ganti Separator dengan div border */}
              <div className="border-t pt-4"></div>

              {/* Detail Biaya */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Berat Paket</span>
                  <span>{packageWeight} kg</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Harga per kg</span>
                  <span>Rp {pricePerKg.toLocaleString('id-ID')}</span>
                </div>
                {/* Ganti Separator dengan div border */}
                <div className="border-t pt-2"></div>
                <div className="flex justify-between font-semibold">
                  <span>Total Biaya</span>
                  <span>Rp {calculatePrice().toLocaleString('id-ID')}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;