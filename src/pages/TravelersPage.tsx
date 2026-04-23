import { useState, useEffect, useMemo, ChangeEvent } from "react";
import { motion } from "framer-motion";
import { Star, MapPin, Calendar, Package, ArrowLeft, RefreshCw, Upload, Search, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate, useSearchParams } from "react-router-dom";
import { TravelerRouteService, TravelerRoute } from "@/services/TravelerRouteService";
import { TravelerService, Traveler } from "@/services/TravelerService";
import { supabase } from '@/lib/supabaseClient';

interface TravelerWithRoute {
  id: string;
  name: string;
  photo_url?: string;

  route: string;

  from_city: string;
  to_city: string;

  capacity: number;
  available: number;

  routeId: string | null;
  travel_date?: string;
  vehicle_type?: string;

  is_available?: boolean;
  available_from?: string;
  available_until?: string;
  is_verified?: boolean;
  rating?: number;
  trips?: number;
}

const TravelersPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const fromCity = searchParams.get('from');
  const toCity = searchParams.get('to');
  const service = searchParams.get('service') || 'titip-beli';
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const [showDebug, setShowDebug] = useState(false);
  const [showFilter, setShowFilter] = useState(false);
  const [filterDate, setFilterDate] = useState("");
const [filterAvailability, setFilterAvailability] = useState("");
const [filterCity, setFilterCity] = useState("");
  const [filterFrom, setFilterFrom] = useState('');
const [filterTo, setFilterTo] = useState('');
const [filterVehicle, setFilterVehicle] = useState('');
const [routes, setRoutes] = useState<any[]>([]);
const [travelers, setTravelers] = useState<TravelerWithProfile[]>([]);
const [assignments, setAssignments] = useState<any[]>([]);

type TravelerWithProfile = Traveler & {
  profiles?: {
    name?: string;
    photo_url?: string;
    verified?: boolean;
    rating?: number;
    trips?: number;
  };
  is_available?: boolean;
  available_from?: string;
  available_until?: string;
};

const refreshData = async () => {
  try {
    setLoading(true);
    setError(null);

    const { data: travelersData } = await supabase
      .from("travelers")
      .select(`*, profiles(*)`);

    const { data: routesData } = await supabase
      .from("traveler_routes")
      .select("*");

    // 🔥 AMBIL SEMUA ASSIGNMENTS (INI KUNCI)
    const { data: assignmentsData, error } = await supabase
  .from("trip_assignments")
  .select("*");

console.log("ASSIGNMENTS ERROR:", error);
console.log("ASSIGNMENTS DATA:", assignmentsData);

    setTravelers(travelersData || []);
    setRoutes(routesData || []);
    setAssignments(assignmentsData || []); // ⬅️ TAMBAH STATE BARU

  } catch (err) {
    setError("Gagal load data");
  } finally {
    setLoading(false);
  }
};

useEffect(() => {
  const channel = supabase
    .channel('traveler-availability')
    .on(
      'postgres_changes',
      {
        event: 'UPDATE',
        schema: 'public',
        table: 'travelers'
      },
      (payload) => {
        const updatedTraveler = payload.new;

        setTravelers((prev) =>
          prev.map((t) =>
            t.id === updatedTraveler.id
              ? { ...t, ...updatedTraveler }
              : t
          )
        );
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}, []);

  // Fetch data saat komponen dimuat
  useEffect(() => {
    refreshData();
  }, []);

  useEffect(() => {
  const fetchAssignments = async () => {
    const { data, error } = await supabase
      .from("trip_assignments")
      .select("*");

    if (error) {
      console.error("ERROR FETCH ASSIGNMENTS:", error);
      return;
    }

    console.log("ASSIGNMENTS DATA:", data);
    setAssignments(data || []);
  };

  fetchAssignments();
}, []);

  // Fungsi untuk import data mock
  const handleImportData = async () => {
    try {
      setImporting(true);
      
      // Data traveler yang akan di-import
      const travelersToImport = [
        { 
          name: "Ahmad Rizky", 
          email: "ahmad.rizky@example.com",
          role: "traveler",
          rating: 4.9, 
          trips: 124, 
          verified: true,
          is_active: true,
          bio: "Traveler rutin rute Jakarta-Surabaya",
          phone: "+62 812-3456-7890",
          address: "Jl. Sudirman No. 123, Jakarta",
          city: "Jakarta",
          postal_code: "10110",
          date_of_birth: "1990-05-15",
          photo_url: "https://randomuser.me/api/portraits/men/1.jpg"
        },
        { 
          name: "Siti Nurhaliza", 
          email: "siti.nurhaliza@example.com",
          role: "traveler",
          rating: 4.8, 
          trips: 89, 
          verified: true,
          is_active: true,
          bio: "Suka membantu orang dengan mengantarkan barang",
          phone: "+62 813-2345-6789",
          address: "Jl. Braga No. 45, Bandung",
          city: "Bandung",
          postal_code: "40111",
          date_of_birth: "1992-08-22",
          photo_url: "https://randomuser.me/api/portraits/women/1.jpg"
        },
        { 
          name: "Budi Santoso", 
          email: "budi.santoso@example.com",
          role: "traveler",
          rating: 4.7, 
          trips: 156, 
          verified: true,
          is_active: true,
          bio: "Traveler rutin rute Semarang-Bali",
          phone: "+62 814-3456-7890",
          address: "Jl. Pemuda No. 67, Semarang",
          city: "Semarang",
          postal_code: "50132",
          date_of_birth: "1988-12-10",
          photo_url: "https://randomuser.me/api/portraits/men/2.jpg"
        },
        { 
          name: "Dewi Lestari", 
          email: "dewi.lestari@example.com",
          role: "traveler",
          rating: 5.0, 
          trips: 67, 
          verified: true,
          is_active: true,
          bio: "Sering melakukan perjalanan bisnis ke Jakarta",
          phone: "+62 815-4567-8901",
          address: "Jl. Sukarno Hatta No. 89, Malang",
          city: "Malang",
          postal_code: "65141",
          date_of_birth: "1995-03-25",
          photo_url: "https://randomuser.me/api/portraits/women/2.jpg"
        },
        { 
          name: "Rizki Pratama", 
          email: "rizki.pratama@example.com",
          role: "traveler",
          rating: 4.6, 
          trips: 201, 
          verified: true,
          is_active: true,
          bio: "Traveler dengan jadwal fleksibel ke berbagai kota",
          phone: "+62 816-5678-9012",
          address: "Jl. Thamrin No. 234, Jakarta",
          city: "Jakarta",
          postal_code: "10250",
          date_of_birth: "1987-07-18",
          photo_url: "https://randomuser.me/api/portraits/men/3.jpg"
        },
      ];
      
      // Upsert travelers
      const { data: upsertedTravelers, error: travelersError } = await supabase
        .from('profiles')
        .upsert(travelersToImport, { onConflict: 'email' })
        .select();
      
      if (travelersError) throw travelersError;
      if (!upsertedTravelers || upsertedTravelers.length === 0) {
        throw new Error("Gagal mendapatkan data traveler setelah proses upsert.");
      }
      
      // Create traveler accounts for these profiles
      const travelerAccountsToInsert = upsertedTravelers.map(profile => ({
        user_id: profile.id,
        is_active: true,
        // Tambahkan field lain yang diperlukan untuk tabel travelers
      }));
      
      const { data: insertedAccounts, error: accountsError } = await supabase
        .from('travelers')
        .upsert(travelerAccountsToInsert, { onConflict: 'user_id' })
        .select();
      
      if (accountsError) throw accountsError;
      
      // Create routes
      const routesToImport = [
        {
          traveler_id: insertedAccounts.find(a => a.user_id === upsertedTravelers.find(t => t.email === "ahmad.rizky@example.com")?.id)?.id,
          from_city: "Jakarta",
          to_city: "Surabaya",
          from_province: "DKI Jakarta",
          to_province: "Jawa Timur",
          travel_date: "2026-01-28",
          estimated_arrival_date: "2026-01-29",
          status: "active",
          price: 150000,
          capacity_kg: 8,
          available_kg: 8,
          notes: "Berangkat pagi, tiba sore hari"
        },
        {
          traveler_id: insertedAccounts.find(a => a.user_id === upsertedTravelers.find(t => t.email === "siti.nurhaliza@example.com")?.id)?.id,
          from_city: "Bandung",
          to_city: "Yogyakarta",
          from_province: "Jawa Barat",
          to_province: "DI Yogyakarta",
          travel_date: "2026-01-29",
          estimated_arrival_date: "2026-01-29",
          status: "active",
          price: 100000,
          capacity_kg: 6,
          available_kg: 6,
          notes: "Via Tol Cipularang"
        },
        {
          traveler_id: insertedAccounts.find(a => a.user_id === upsertedTravelers.find(t => t.email === "budi.santoso@example.com")?.id)?.id,
          from_city: "Semarang",
          to_city: "Bali",
          from_province: "Jawa Tengah",
          to_province: "Bali",
          travel_date: "2026-01-30",
          estimated_arrival_date: "2026-01-31",
          status: "active",
          price: 200000,
          capacity_kg: 10,
          available_kg: 10,
          notes: "Ferry available"
        },
        {
          traveler_id: insertedAccounts.find(a => a.user_id === upsertedTravelers.find(t => t.email === "dewi.lestari@example.com")?.id)?.id,
          from_city: "Jakarta",
          to_city: "Denpasar",
          from_province: "DKI Jakarta",
          to_province: "Bali",
          travel_date: "2026-02-05",
          estimated_arrival_date: "2026-02-06",
          status: "active",
          price: 300000,
          capacity_kg: 15,
          available_kg: 15,
          notes: "Flight available"
        },
        {
          traveler_id: insertedAccounts.find(a => a.user_id === upsertedTravelers.find(t => t.email === "rizki.pratama@example.com")?.id)?.id,
          from_city: "Jakarta",
          to_city: "Medan",
          from_province: "DKI Jakarta",
          to_province: "Sumatera Utara",
          travel_date: "2026-02-10",
          estimated_arrival_date: "2026-02-11",
          status: "active",
          price: 250000,
          capacity_kg: 20,
          available_kg: 20,
          notes: "International flight"
        },
      ];
      
      // Delete old routes for these travelers
      const travelerIds = insertedAccounts.map(a => a.id).filter(Boolean);
      if (travelerIds.length > 0) {
        await supabase
          .from('traveler_routes')
          .delete()
          .in('traveler_id', travelerIds);
      }
      
      // Insert new routes
      const { data: routesData, error: routesError } = await supabase
        .from('traveler_routes')
        .insert(routesToImport)
        .select();
      
      if (routesError) throw routesError;
      
      // Refresh data after import
      await refreshData();
      alert(`Berhasil mengimport/memperbarui ${upsertedTravelers.length} traveler dan ${routesData?.length || 0} route!`);
    } catch (error) {
      console.error('Import error:', error);
      alert(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setImporting(false);
    }
  };

const travelersWithRoutes = useMemo(() => {
  return travelers.map((traveler) => {
    const route = routes.find(r => r.traveler_id === traveler.id);

    const travelerAssignments = assignments.filter(
  a =>
    String(a.traveler_id) === String(traveler.id) &&
    a.status === "completed"
);

console.log("ASSIGNMENTS:", assignments);
console.log("MATCH:", traveler.id, travelerAssignments);

   return {
  id: traveler.id,
  name: traveler.profiles?.name || "Traveler",
  photo_url: traveler.profiles?.photo_url,

  route: route
    ? `${route.from_city} → ${route.to_city}`
    : "Belum ada rute",

  from_city: route?.from_city || "",
  to_city: route?.to_city || "",

  capacity: route?.capacity_kg || 0,
  available: route?.available_kg || 0,

  vehicle_type: route?.vehicle_type || "",

  is_available: traveler.is_available ?? true,
  available_from: traveler.available_from,
  available_until: traveler.available_until,

  is_verified: traveler.profiles?.verified ?? false,
  rating: traveler.profiles?.rating ?? 0,

  trips: travelerAssignments.length || 0,
  routeId: route?.id || null,

  travel_date: route?.travel_date || null // ✅ TAMBAH INI
};
  });

}, [travelers, routes, assignments]);


const toISOWithWIB = (localValue: string) => {
  if (!localValue) return null;

  const date = new Date(localValue);

  // anggap input adalah WIB → convert ke UTC
  return new Date(date.getTime() - (7 * 60 * 60 * 1000)).toISOString();
};

  const filteredTravelers = useMemo(() => {
  return travelersWithRoutes.filter((traveler) => {
    const now = new Date(); // ✅ FIX DI SINI

  const isOperationalNow = (() => {
  if (traveler.is_available === false) return false;

  if (!traveler.available_from || !traveler.available_until) return true;

  const now = new Date().getTime();
  const from = new Date(traveler.available_from).getTime();
  const until = new Date(traveler.available_until).getTime();

  return now >= from && now <= until;
})();

console.log("FILTER CHECK:", {
  name: traveler.name,
  is_available: traveler.is_available,
  from: traveler.available_from,
  until: traveler.available_until
});

    const searchLower = searchTerm.toLowerCase();

    const routeDate =
  routes.find(r => r.id === traveler.routeId)?.travel_date || "";

const matchesSearch =
  traveler.name.toLowerCase().includes(searchLower) ||
  traveler.route.toLowerCase().includes(searchLower) ||
  routeDate.includes(searchLower);

    // FILTER KOTA
    const matchesFrom = filterFrom
      ? traveler.from_city.toLowerCase().includes(filterFrom.toLowerCase())
      : true;

    const matchesTo = filterTo
      ? traveler.to_city.toLowerCase().includes(filterTo.toLowerCase())
      : true;

    // FILTER KENDARAAN
    const matchesVehicle = filterVehicle
      ? traveler.vehicle_type === filterVehicle
      : true;

    // FILTER ROUTE (query param)
    const matchesRoute = (() => {
      if (!fromCity || !toCity) return true;

      if (!traveler.route || !traveler.route.includes("→")) return false;

      const [from, to] = traveler.route
        .split("→")
        .map((c: string) => c.trim().toLowerCase());

      return (
  from.includes(fromCity.toLowerCase()) &&
  to.includes(toCity.toLowerCase())
);
    })();

const matchesDate = filterDate
  ? routeDate &&
    new Date(routeDate).toLocaleDateString("id-ID", {
      timeZone: "Asia/Jakarta"
    }) ===
      new Date(filterDate).toLocaleDateString("id-ID", {
        timeZone: "Asia/Jakarta"
      })
  : true;

// FILTER KOTA (dropdown global)
const matchesCity = filterCity
  ? traveler.from_city.toLowerCase().includes(filterCity.toLowerCase()) ||
    traveler.to_city.toLowerCase().includes(filterCity.toLowerCase())
  : true;

// FILTER STATUS (online/offline)
const matchesAvailability = (() => {
  if (!filterAvailability) return true;

  if (filterAvailability === "online") {
    return traveler.is_available === true;
  }

  if (filterAvailability === "offline") {
    return traveler.is_available === false;
  }

  return true;
})();

   return (
  matchesSearch &&
  matchesFrom &&
  matchesTo &&
  matchesVehicle &&
  matchesRoute &&
  matchesDate &&
  matchesCity &&
  matchesAvailability
);
  });
}, [
  travelersWithRoutes,
  searchTerm,
  fromCity,
  toCity,
  filterFrom,
  filterTo,
  filterVehicle,
  filterDate,
filterCity,
filterAvailability
]);

  const handleSelectTraveler = (
  travelerId: string,
  routeId?: string | null,
  selectedService?: string
) => {
  const queryParams = new URLSearchParams();

  queryParams.set('traveler', travelerId);
  if (routeId) queryParams.set('route', routeId);

  if (selectedService === 'send-package') {
    navigate(`/send-package?${queryParams.toString()}`);
  } else {
    navigate(`/titip-beli?${queryParams.toString()}`);
  }
};
 
  if (loading) {
    return (
      <div className="container-custom section-padding py-16">
        <div className="flex justify-center items-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p>Memuat data traveler...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container-custom section-padding py-16">
        <div className="flex flex-col items-center justify-center h-64">
          <p className="text-red-500 mb-4">{error}</p>
          <Button onClick={refreshData} className="mb-4">
            <RefreshCw className="w-4 h-4 mr-2" />
            Coba Lagi
          </Button>
          
          {/* Tampilkan tombol import data jika development */}
          {import.meta.env.MODE === 'development' && (
            <Button variant="outline" onClick={handleImportData} disabled={importing}>
              {importing ? 'Mengimport...' : 'Import Data dari Mock'}
            </Button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="container-custom section-padding py-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <Button variant="ghost" className="mb-4 px-0" onClick={() => navigate("/")}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Kembali
          </Button>
          <h1 className="text-3xl md:text-4xl font-black">
            {service === 'send-package' ? 'Pilih Traveler untuk Pengiriman' : 'Cari Traveler'}
          </h1>
          <p className="text-muted-foreground mt-2">
            {service === 'send-package' 
              ? `Temukan traveler terbaik untuk rute ${fromCity} → ${toCity}.`
              : 'Temukan traveler terbaik untuk mengantarkan barang pesanan Anda.'
            }
          </p>
        </div>
        
        <div className="flex gap-2">
          {/* Tombol untuk refresh data */}
          <Button 
            variant="outline" 
            size="sm" 
            onClick={refreshData}
            disabled={loading}
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-md mb-8">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
        <input
          type="text"
          placeholder="Cari berdasarkan nama, rute, atau tanggal..."
          value={searchTerm}
          onChange={(e: ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value)}
          className="pl-10 w-full p-3 border border-input rounded-lg bg-background text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
        />
      </div>

      {/* Results Count */}
      <div className="mb-6">
        <p className="text-muted-foreground">
          Menampilkan <span className="font-semibold">{filteredTravelers.length}</span> dari <span className="font-semibold">{travelersWithRoutes.length}</span> traveler
        </p>
      </div>

      {/* Tampilkan info debugging jika diaktifkan */}
      {showDebug && (
        <details className="mb-6" open>
          <summary className="cursor-pointer text-sm text-gray-500 font-medium">Debug Info</summary>
          <div className="mt-2 p-4 bg-gray-100 rounded text-xs overflow-auto max-w-full">
            <p>Routes Count: {routes.length}</p>
            <p>Routes Count: {routes.length}</p>
            <p>Travelers with Routes: {travelersWithRoutes.length}</p>
            <p>Travelers with Routes: {travelersWithRoutes.length}</p>
            <p>Filtered Travelers: {filteredTravelers.length}</p>
            <p>From City: {fromCity || 'null'}</p>
            <p>To City: {toCity || 'null'}</p>
            <p>Service: {service || 'null'}</p>
          </div>
        </details>
      )}

      {/* Traveler Grid */}
      {filteredTravelers.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTravelers.map((traveler: TravelerWithRoute, index: number) => (
            <motion.div
              key={`${traveler.id}-${traveler.routeId || 'no-route'}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="card-elevated p-6 group hover:shadow-lg transition-shadow"
            >
              {/* Header */}
              <div className="flex items-center gap-3">
                <div className="relative w-14 h-14">
                  {traveler.photo_url ? (
                    <img 
                      src={traveler.photo_url} 
                      alt={traveler.name} 
                      className="w-14 h-14 rounded-full object-cover border-2 border-background shadow-sm"
                      onError={(e) => {
                        // Fallback jika gambar gagal dimuat
                        const target = e.target as HTMLImageElement;
                        target.style.display = 'none';
                        // Tampilkan elemen fallback
                        const parent = target.parentElement;
                        if (parent) {
                          const fallback = parent.querySelector('.avatar-fallback');
                          if (fallback) {
                            (fallback as HTMLElement).style.display = 'flex';
                          }
                        }
                      }}
                    />
                  ) : null}
                  
                  {/* Elemen fallback yang akan ditampilkan jika gambar gagal dimuat atau tidak ada */}
                  <div 
                    className="avatar-fallback w-14 h-14 rounded-full bg-gray-200 flex items-center justify-center border-2 border-background shadow-sm"
                    style={{ display: traveler.photo_url ? 'none' : 'flex' }}
                  >
                    <span className="text-gray-500 font-semibold text-lg">
                      {traveler.name ? traveler.name.charAt(0).toUpperCase() : 'T'}
                    </span>
                  </div>
                  
                  {traveler.is_verified && (
                    <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                      <CheckCircle className="w-3 h-3 text-white" />
                    </div>
                  )}
                </div>
                <div>
                  <h4 className="font-semibold text-lg">{traveler.name}</h4>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <Star className="w-4 h-4 fill-accent text-accent" />
                    <span>{traveler.rating || 0}</span>
                    <span className="mx-1">·</span>
                    <span>{traveler.trips || 0} trip</span>
                  </div>
                </div>
              </div>

              {/* Route Info */}
              <div className="space-y-2 mb-4 text-sm">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-primary flex-shrink-0" />
                  <span className="font-medium">{traveler.route}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Calendar className="w-4 h-4 flex-shrink-0" />
                  <span>
  {traveler.travel_date
    ? new Date(traveler.travel_date).toLocaleDateString("id-ID", {
  timeZone: "Asia/Jakarta"
})
    : "-"}
</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Package className="w-4 h-4 flex-shrink-0" />
                  <span>
                    Sisa <span className={`font-semibold ${traveler.available === 0 ? 'text-red-500' : 'text-foreground'}`}>{traveler.available}kg</span> dari {traveler.capacity}kg
                  </span>
                </div>
              </div>

<div className="flex items-center gap-2 text-muted-foreground text-sm">
                {traveler.vehicle_type === 'motor' && '🛵 Motor'}
                {traveler.vehicle_type === 'mobil' && '🚗 Mobil'}
                {traveler.vehicle_type === 'bus' && '🚌 Bus'}
                {traveler.vehicle_type === 'pesawat' && '✈️ Pesawat'}
                {!traveler.vehicle_type && '🚗 Tidak diketahui'}
              </div>

              {/* Capacity Bar */}
              <div className="mb-4">
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      traveler.available === 0 ? 'bg-red-500' : 'bg-secondary'
                    }`}
                    style={{
                      width: `${traveler.capacity > 0 ? ((traveler.capacity - traveler.available) / traveler.capacity) * 100 : 0}%`,
                    }}
                  />
                </div>
              </div>

              
              {/* Action Button */}
              <div className="flex gap-2">
  {/* Tombol Titip Beli */}
  <Button
    className="flex-1 bg-gradient-to-r from-primary to-primary/80 border-0"
    onClick={() => handleSelectTraveler(traveler.id, traveler.routeId, 'titip-beli')}
    disabled={traveler.available === 0}
  >
    {traveler.available === 0 ? 'Slot Penuh' : 'Titip Beli'}
  </Button>

  {/* Tombol Kirim Barang */}
  <Button
    className="flex-1 bg-gradient-to-r from-secondary to-secondary/80 border-0"
    onClick={() => handleSelectTraveler(traveler.id, traveler.routeId, 'send-package')}
    disabled={traveler.available === 0}
  >
    {traveler.available === 0 ? 'Slot Penuh' : 'Kirim Barang'}
  </Button>
</div>

            </motion.div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <p className="text-muted-foreground mb-4">Tidak ada traveler yang ditemukan untuk pencarian "<span className="font-medium text-foreground">{searchTerm}</span>"</p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
  {/* Filter Kota Asal */}
  <input
    type="text"
    placeholder="Filter kota asal..."
    value={filterFrom}
    onChange={(e) => setFilterFrom(e.target.value)}
    className="p-3 border rounded-lg"
  />

  {/* Filter Kota Tujuan */}
  <input
    type="text"
    placeholder="Filter kota tujuan..."
    value={filterTo}
    onChange={(e) => setFilterTo(e.target.value)}
    className="p-3 border rounded-lg"
  />

  {/* Filter Kendaraan */}
  <select
    value={filterVehicle}
    onChange={(e) => setFilterVehicle(e.target.value)}
    className="p-3 border rounded-lg"
  >
    <option value="">Semua Kendaraan</option>
    <option value="motor">Motor</option>
    <option value="mobil">Mobil</option>
    <option value="bus">Bus</option>
    <option value="pesawat">Pesawat</option>
  </select>
</div>

          <div className="flex justify-center gap-4">
            {/* Tampilkan tombol untuk refresh data */}
            <Button onClick={refreshData}>
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh Data
            </Button>
            
            {/* Tombol untuk import data (hanya di development) */}
            {import.meta.env.MODE === 'development' && (
              <Button variant="outline" onClick={handleImportData} disabled={importing}>
                <Upload className={`w-4 h-4 mr-2 ${importing ? 'animate-pulse' : ''}`} />
                {importing ? 'Mengimport...' : 'Import Data dari Mock'}
              </Button>
            )}
          </div>
          
          {/* Tampilkan info debugging jika diaktifkan */}
          {showDebug && (
            <details className="mt-8 text-left" open>
              <summary className="cursor-pointer text-sm text-gray-500 font-medium">Debug Info</summary>
              <pre className="mt-2 p-4 bg-gray-100 rounded text-xs overflow-auto max-w-full mx-auto">
                <p>Routes Count: {routes.length}</p>
                <p>Routes Count: {routes.length}</p>
                <p>Travelers with Routes: {travelersWithRoutes.length}</p>
                <p>Travelers with Routes: {travelersWithRoutes.length}</p>
                <p>Filtered Travelers: {filteredTravelers.length}</p>
                <p>From City: {fromCity || 'null'}</p>
                <p>To City: {toCity || 'null'}</p>
                <p>Service: {service || 'null'}</p>
              </pre>
            </details>
          )}
        </div>
      )}
    </div>
  );
};

export default TravelersPage;