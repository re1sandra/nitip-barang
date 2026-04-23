 // src/pages/TravelerDashboardPage.tsx
import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from '@/contexts/AuthContext';
import { 
  User, 
  ArrowRight, 
  LogOut, 
  Package, 
  DollarSign, 
  CheckCircle, 
  Clock, 
  MapPin, 
  AlertCircle, 
  RefreshCw,
  Route,
  Navigation,
  Store
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Avatar from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { supabase } from '@/lib/supabaseClient';
import { RealtimeService } from "@/services/realtimeService";
import { NotificationService } from "@/services/notificationService";
import { QRCodeCanvas } from 'qrcode.react';

type Vehicle = "motor" | "mobil" | "bus" | "kereta" | "pesawat" | "kapal";
type EtaVehicle = "motor" | "car" | "bus" | "train" | "plane" | "ship";
// Define interfaces
interface Traveler {
  id: string;
  user_id: string;
  id_number?: string;
  phone?: string;
  is_verified?: boolean;
  is_available?: boolean;
  available_from?: string;
  available_until?: string;
  created_at?: string;
  updated_at?: string;
}

interface TripAssignment {
  id: string;
  order_id: string;
  traveler_id: string;
  route_id: string;
  pos_partner_id: string;
  status: string;
  commission: number;
  pos_fee: number;
  pickup_proof_url?: string;
  delivery_proof_url?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  // Related data
  orders?: {
    id: string;
    order_number: string;
    item_name: string;
    status: string;
    total_amount: number;
    customer_id: string;
    service_type?: string;
    barcode_code?: string;
    item_image_url?: string; 
    item_photo?: string;
  };
 traveler_routes?: {
  id: string;
  from_city: string;
  to_city: string;
  travel_date: string;
  from_lat: number;
  from_lng: number;
};
  pos_partners?: {
    id: string;
    business_name: string;
    address: string;
    city: string;
    latitude: number;
    longitude: number;
  };
  estimated_arrival_time?: string;  
  actual_arrival_time?: string;

  vehicle_type?: 
  | "motor"
  | "mobil"
  | "bus"
  | "kereta"
  | "pesawat"
  | "kapal";
}

const calculateETA = (
  travelDate: string | null | undefined,
  fromLat: number,
  fromLng: number,
  toLat: number,
  toLng: number,
  vehicle: EtaVehicle
): string | null => {

  try {

    const now = new Date();                                  
    let start = now;

    if (travelDate) {

      const travel = new Date(travelDate);

      if (!isNaN(travel.getTime())) {

        if (travel.getTime() > now.getTime()) {
          start = travel;
        }
      }
    }

    if (
  fromLat == null || fromLng == null ||
  toLat == null || toLng == null ||
  isNaN(fromLat) || isNaN(fromLng) || isNaN(toLat) || isNaN(toLng)
) {
  console.warn("ETA gagal: koordinat tidak valid", {fromLat, fromLng, toLat, toLng});
  return null;
}

    const distance = calculateDistance(fromLat, fromLng, toLat, toLng);

    if (distance <= 0) return null;

    const avgSpeedMap: Record<EtaVehicle, number> = {
      motor: 40,
      car: 60,
      bus: 50,
      train: 90,
      plane: 700,
      ship: 35
    };

    const avgSpeed = avgSpeedMap[vehicle] || 50;

    const travelHours = distance / avgSpeed;

    const eta = new Date(
      start.getTime() + travelHours * 3600000
    );

    return eta.toISOString();

  } catch (err) {
    console.error("ETA error:", err);
    return null;
  }
};

const mapVehicleToEta = (vehicle: Vehicle): EtaVehicle => {
  switch(vehicle) {
    case "mobil": return "car";
    case "kereta": return "train";
    case "pesawat": return "plane";
    case "kapal": return "ship";
    default: return vehicle; 
  }
};

const calculateDistance = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
) => {
  const R = 6371; // km

  console.log("FROM:", lat1, lon1);
console.log("TO:", lat2, lon2);

  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;

  const a =
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI/180) *
    Math.cos(lat2 * Math.PI/180) *
    Math.sin(dLon/2) *
    Math.sin(dLon/2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};

const TravelerDashboardPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const travelerName = user?.name || "Traveler";
  
  const [assignments, setAssignments] = useState<TripAssignment[]>([]);
  const [travelerInfo, setTravelerInfo] = useState<Traveler | null>(null);
  const [earningsStats, setEarningsStats] = useState({ 
    total: "Rp 0", 
    thisMonth: "Rp 0", 
    trips: 0,
    pending: "Rp 0"
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load traveler data
  const loadTravelerData = useCallback(async () => {
    if (!user?.id) return;
    
    try {
      setIsLoading(true);
      setError(null);
      
      const { data: travelerData, error: travelerError } = await supabase
        .from('travelers')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();
      
      if (travelerError && travelerError.code !== 'PGRST116') {
        throw travelerError;
      }
      
      setTravelerInfo(travelerData);
      console.log("Traveler INFO:", travelerData);
      console.log("USER ID:", user.id);

    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, [user?.id]);

  
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  
  const loadEarningsStats = useCallback(async () => {
  if (!travelerInfo?.id) return;

  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  try {
    // ✅ Ambil SEMUA assignment traveler
    const { data: allAssignments } = await supabase
      .from('trip_assignments')
      .select('id, order_id, commission, updated_at, status, is_escrow_released')
      .eq('traveler_id', travelerInfo.id);

    const data = allAssignments ?? [];

    // =========================
    // ✅ TOTAL (HANYA escrow released)
    // =========================
    const released = data.filter(a => a.is_escrow_released === true);

    const totalEarnings = released.reduce(
      (sum, a) => sum + Number(a.commission || 0),
      0
    );

    const thisMonthEarnings = released
      .filter(a => {
        const d = new Date(a.updated_at);
        return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
      })
      .reduce((sum, a) => sum + Number(a.commission || 0), 0);

    // =========================
    // 🔥 PENDING (SEMUA BELUM ESCROW RELEASE)
    // =========================
    const pending = data.filter(a => a.is_escrow_released === false);

    const pendingEarnings = pending.reduce(
      (sum, a) => sum + Number(a.commission || 0),
      0
    );

    // =========================
    // ✅ TRIPS (UNIQUE ORDER)
    // =========================
    const uniqueTxMap = new Map();

    data.forEach((t: any) => {
      if (!uniqueTxMap.has(t.order_id)) {
        uniqueTxMap.set(t.order_id, t);
      }
    });

    const uniqueTrips = uniqueTxMap.size;

    setEarningsStats({
      total: `Rp ${totalEarnings.toLocaleString('id-ID')}`,
      thisMonth: `Rp ${thisMonthEarnings.toLocaleString('id-ID')}`,
      trips: uniqueTrips,
      pending: `Rp ${pendingEarnings.toLocaleString('id-ID')}`
    });

  } catch (err: any) {
    console.error('Error loading earnings stats:', err);
  }
}, [travelerInfo?.id]);


  const loadAssignments = useCallback(async () => {
  if (!travelerInfo?.id) return;

  try {
    const { data: assignmentsData, error: assignmentsError } = await supabase
      .from('trip_assignments')
      .select(`
        *,
        orders (
          id,
          order_number,
          item_name,
          status,
          total_amount,
          customer_id,
          service_type,
          barcode_code,
          item_image_url,
          item_photo
        ),
        traveler_routes (
          id,
          from_city,
          to_city,
          travel_date,
          from_lat,
          from_lng
        ),
        pos_partners (
          id,
          business_name,
          address,
          city,
          latitude,
          longitude
        )
      `)
      .eq('traveler_id', travelerInfo.id)
      .order('created_at', { ascending: false });

    if (assignmentsError) throw assignmentsError;

    console.log("Traveler Assignments:", assignmentsData);

    setAssignments(assignmentsData || []);

  } catch (err: any) {
    console.error('Error loading assignments:', err);
    setError(err.message || 'Gagal memuat data penugasan');
  }
}, [travelerInfo?.id]);

  const updateTripStatus = async (
  assignmentId: string,
  newStatus: string,
  orderId: string,
  eta?: string,
  assignment?: TripAssignment
) => {
  try {
    // 1. Validasi order
    const { data: order, error: orderError } = await supabase
      .from("orders")
      .select("id, status")
      .eq("id", orderId)
      .maybeSingle();

    if (orderError) throw orderError;

    if (!order ) {
      NotificationService.error(
        "Belum Bisa Diproses",
        "Order belum dibayar atau tidak valid."
      );
      return;
    }

    // 2. Update trip_assignments (HANYA SEKALI)
    const { error: assignmentError } = await supabase
  .from("trip_assignments")
  .update({
    status: newStatus,
    updated_at: new Date().toISOString(),
    ...(eta ? { estimated_arrival_time: eta } : {})
  })
  .eq("id", assignmentId)
  .eq("traveler_id", travelerInfo?.id);

if (assignmentError) throw assignmentError;

    // 3. Update orders
    const { error: orderUpdateError } = await supabase
      .from("orders")
      .update({
        status: mapAssignmentToOrderStatus(newStatus),
        updated_at: new Date().toISOString()
      })
      .eq("id", orderId);

    if (orderUpdateError) throw orderUpdateError;

    await supabase
  .from("shipments")
  .update({
    status: newStatus,
    updated_at: new Date().toISOString()
  })
  .eq("order_id", orderId);

    // 4. Notif kalau sampai POS
    if (newStatus === "arrived_at_pos" && assignment) {
      await supabase.from("notifications").insert({
        user_id: assignment.pos_partners?.id,
        title: "Traveler Sampai",
        message: "Traveler sudah tiba di pos, siap scan barcode"
      });
    }

    await loadAssignments();

    NotificationService.success(
      "Berhasil!",
      `Status diubah ke: ${newStatus}`
    );

  } catch (err: any) {
    NotificationService.error(
      "Gagal update status",
      err.message
    );
  }
};

const mapAssignmentToOrderStatus = (status: string) => {
  switch (status) {
    case "in_progress":
      return "in_progress";

    case "picked_up":
      return "picked_up";

    case "in_transit":
      return "in_transit";

    case "arrived_at_pos":
      return "arrived_at_pos";

    case "completed":
      return "completed";

    default:
      return "paid_escrow";
  }
};
  // Load data when component mounts
  useEffect(() => {
    loadTravelerData();
  }, [loadTravelerData]);

  useEffect(() => {
  const updateTravelDate = async () => {
    if (!travelerInfo?.id || !travelerInfo?.available_from) return;

    await supabase
      .from("traveler_routes")
      .update({
        travel_date: new Date(travelerInfo.available_from)
          .toISOString()
          .split("T")[0]
      })
      .eq("traveler_id", travelerInfo.id);
  };

  updateTravelDate();
}, [travelerInfo]);

  // Load assignments and stats when traveler info is available
  useEffect(() => {
    if (travelerInfo?.id) {
      loadAssignments();
      loadEarningsStats();
    }
  }, [travelerInfo?.id, loadAssignments, loadEarningsStats]);

  // Subscribe to real-time updates
  useEffect(() => {
    if (!travelerInfo?.id) return;

    const assignmentSubscription = RealtimeService.subscribe(
      `traveler-assignments-${travelerInfo.id}`,
      'trip_assignments',
      `traveler_id=eq.${travelerInfo.id}`,
      (payload) => {
        setAssignments((prevAssignments) => {
          const updatedAssignment = payload.new;
          switch (payload.eventType) {
            case 'INSERT':
              return [updatedAssignment, ...prevAssignments];
            case 'UPDATE':
              return prevAssignments.map(a => 
                a.id === updatedAssignment.id 
                  ? { ...a, ...updatedAssignment, 
    traveler_routes: a.traveler_routes,
    pos_partners: a.pos_partners
  }
                  : a
              );
            case 'DELETE':
              return prevAssignments.filter(a => a.id !== payload.old.id);
            default:
              return prevAssignments;
          }
        });

        loadEarningsStats();
      }
    );

    return () => {
      assignmentSubscription.unsubscribe();
    };
  }, [travelerInfo?.id, loadEarningsStats]);

  // Status badge helper
  const getStatusBadge = (status: string) => {
  switch (status) {
    case "assigned":
      return <Badge>Ditugaskan</Badge>;

    case "in_progress":
      return <Badge>Dalam Perjalanan</Badge>; // ✅ BUKAN "Dalam Perjalanan"

    case "picked_up":
      return <Badge>Barang Diambil</Badge>;

    case "in_transit":
      return <Badge>Sedang Diantar</Badge>; // ✅ INI "Dalam Perjalanan" versi kamu

    case "arrived_at_pos":
      return <Badge>Tiba di Pos</Badge>;

    case "completed":
      return <Badge>Selesai</Badge>;

    default:
      return <Badge>{status}</Badge>;
  }
};

  // Format price
 const formatPrice = (price?: number) => {
  if (price === null || price === undefined) return "Rp 0";
  return `Rp ${Number(price).toLocaleString('id-ID')}`;
};

const formatToDatetimeLocal = (value?: string) => {
  if (!value) return "";

  const date = new Date(value);

  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    date.getFullYear() +
    "-" +
    pad(date.getMonth() + 1) +
    "-" +
    pad(date.getDate()) +
    "T" +
    pad(date.getHours()) +
    ":" +
    pad(date.getMinutes())
  );
};

const toLocalDatetimeInput = (value?: string) => {
  if (!value) return "";

  const date = new Date(value);

  const pad = (n: number) => String(n).padStart(2, "0");

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

const isTravelerActive = () => {
  if (!travelerInfo) return false;

  const now = new Date();

  // kalau belum aktif
  if (
    travelerInfo.available_from &&
    new Date(travelerInfo.available_from) > now
  ) return false;

  // kalau sudah lewat
  if (
    travelerInfo.available_until &&
    new Date(travelerInfo.available_until) < now
  ) return false;

  return travelerInfo.is_available ?? false;
};

  return (
    <div className="relative min-h-screen overflow-hidden via-blue-300 to-secondary/40">
      {/* Decorative elements */}
      <div className="absolute top-0 -left-4 w-72 h-72 bg-secondary/20 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
      <div className="absolute top-0 -right-4 w-72 h-72 bg-blue-400/20 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
      <div className="absolute -bottom-8 left-20 w-72 h-72 bg-primary/20 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>

      <div className="relative z-10">
        {/* Header */}
        <div className="bg-white/10 backdrop-blur-lg border-b border-white/20">
          <div className="container-custom section-padding py-8">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              <div className="flex items-center gap-4">
                <div className="relative">
                  <Avatar
                    src={(user as any)?.avatar_url || (user as any)?.photo_url}
                    alt={travelerName}
                    size="xl"
                    className="border-2 border-white/20"
                    fallback={travelerName}
                  />
                  <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                    <User className="w-3 h-3 text-white" />
                  </div>
                </div>
                <div>
                  <h1 className="text-3xl md:text-4xl font-black text-foreground">Dashboard Traveler</h1>
                  <p className="text-muted-foreground text-lg">Selamat datang kembali, <span className="font-bold text-foreground">{travelerName}</span>!</p>
                </div>
              </div>
              
              <div className="flex flex-wrap gap-3">
                <Button 
                  variant="outline" 
                  onClick={() => navigate("/")} 
                  className="bg-white/20 backdrop-blur-md border border-white/20 shadow-lg hover:bg-white/30"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Keluar
                </Button>
                <Button 
                  variant="outline" 
                  onClick={loadTravelerData} 
                  disabled={isLoading}
                  className="bg-white/20 backdrop-blur-md border border-white/20 shadow-lg hover:bg-white/30"
                >
                  <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                  Refresh
                </Button>
              </div>
            </div>
          </div>
        </div>


        {/* Main Content */}
        <div className="container-custom section-padding py-8">
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Left Column - Stats */}
            <div className="lg:col-span-1 space-y-6">
              {/* Stats Card */}
              <div className="bg-white/10 backdrop-blur-lg rounded-3xl shadow-xl p-6 border border-white/20">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="font-bold text-xl text-foreground flex items-center gap-2">
                    <DollarSign className="w-5 h-5 text-primary" />
                    Statistik Penghasilan
                  </h3>
                </div>
                
                <div className="space-y-4">
                  <div className="bg-white/10 backdrop-blur-sm p-4 rounded-2xl border border-white/20">
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Total Penghasilan</span>
                      <span className="font-black text-2xl text-primary">{earningsStats.total}</span>
                    </div>
                  </div>
                  <div className="bg-green-50/50 backdrop-blur-sm p-4 rounded-2xl border border-green-200/50">
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Bulan Ini</span>
                      <span className="font-bold text-xl text-green-600">{earningsStats.thisMonth}</span>
                    </div>
                  </div>
                  <div className="bg-blue-50/50 backdrop-blur-sm p-4 rounded-2xl border border-blue-200/50">
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Total Perjalanan</span>
                      <span className="font-bold text-xl text-blue-600">{earningsStats.trips}</span>
                    </div>
                  </div>
                  <div className="bg-orange-50/50 backdrop-blur-sm p-4 rounded-2xl border border-orange-200/50">
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Menunggu Pembayaran</span>
                      <span className="font-bold text-xl text-orange-600">{earningsStats.pending}</span>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Waktu Operasional */}
{travelerInfo && (
  <div className="bg-white/10 backdrop-blur-lg rounded-3xl shadow-xl p-6 border border-white/20">
    <h3 className="font-bold text-xl text-foreground mb-4 flex items-center gap-2">
      <Clock className="w-5 h-5 text-primary" />
      Waktu Operasional
    </h3>

    <div className="space-y-3">
      <div>
        <p className="text-xs text-muted-foreground">Mulai</p>
        <input
          type="datetime-local"
          value={toLocalDatetimeInput(travelerInfo?.available_from)}
          onChange={(e) =>
  setTravelerInfo(prev =>
    prev
      ? {
          ...prev,
          available_from: new Date(e.target.value).toISOString()
        }
      : prev
  )
}
          className="w-full p-2 rounded-lg bg-white/20"
        />
      </div>

      <div>
        <p className="text-xs text-muted-foreground">Sampai</p>
        <input
          type="datetime-local"
          value={formatToDatetimeLocal(travelerInfo.available_until)}
          onChange={(e) =>
  setTravelerInfo(prev =>
    prev
      ? {
          ...prev,
          available_until: new Date(e.target.value).toISOString()
        }
      : prev
  )
}
          className="w-full p-2 rounded-lg bg-white/20"
        />
      </div>

      <Button
        onClick={async () => {
          if (!travelerInfo?.id) return;

          const { error } = await supabase
  .from("travelers")
  .update({
  available_from: travelerInfo.available_from,
  available_until: travelerInfo.available_until,
  is_available: true,
  updated_at: new Date().toISOString() // ini boleh tetap UTC
})
  .eq("id", travelerInfo.id);

          if (error) {
            NotificationService.error("Gagal update", error.message);
          } else {
            NotificationService.success("Berhasil", "Waktu operasional diperbarui");
            loadTravelerData();
          }
        }}
      >
        Simpan
      </Button>
    </div>
  </div>
)}
            </div>

            {/* Right Column - Trip Assignments */}
            <div className="lg:col-span-2">
              <div className="bg-white/10 backdrop-blur-lg rounded-3xl shadow-xl p-6 border border-white/20">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="font-bold text-xl text-foreground flex items-center gap-2">
                    <Route className="w-5 h-5 text-primary" />
                    Penugasan Perjalanan
                  </h3>
                  <div className="flex items-center gap-2">
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={loadAssignments}
                      disabled={isLoading}
                      className="text-primary hover:bg-white/10"
                    >
                      <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
                    </Button>
                    <Button variant="ghost" size="sm" className="text-primary hover:bg-white/10">
                      Lihat Semua
                      <ArrowRight className="w-4 h-4 ml-1" />
                    </Button>
                  </div>
                </div>
                
                {isLoading ? (
                  <div className="flex justify-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                  </div>
                ) : assignments.length > 0 ? (
                  <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
                    {assignments.map((assignment) => (
                      <div key={assignment.id} className="bg-white/10 backdrop-blur-sm p-5 rounded-2xl border border-white/20 hover:bg-white/20 transition-all">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2 flex-wrap">
                                <span className="font-bold text-lg text-foreground">
                                  {assignment.orders?.order_number || `ORD-${assignment.order_id.slice(0,6).toUpperCase()}`}
                                </span>

                                <span className="text-xs text-muted-foreground">
                                  #{assignment.id.slice(0,6).toUpperCase()}
                                </span>

                                {getStatusBadge(assignment.status)}
                              </div>

                              <p className="text-xs text-muted-foreground">
                                Dibuat: {new Date(assignment.created_at).toLocaleDateString('id-ID', {
                                  timeZone: 'Asia/Jakarta',
                                  day: '2-digit',
                                  month: 'short',
                                  year: 'numeric'
                                })}
                              </p>     
                              
                                            
                            {assignment.traveler_routes && (
                              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                                <MapPin className="w-4 h-4" />
                                <span>{assignment.traveler_routes.from_city} → {assignment.traveler_routes.to_city}</span>
                              </div>
                            )}

                            {/* ETA */}
                            {assignment.estimated_arrival_time && !isNaN(new Date(assignment.estimated_arrival_time).getTime()) && (
  <p className="text-sm text-muted-foreground">
    ETA: {new Date(assignment.estimated_arrival_time).toLocaleString('id-ID', {
      timeZone: 'Asia/Jakarta',
      weekday: 'long',
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })}
  </p>
)}

                          {assignment.orders && (
                            <>
                              {assignment.orders?.service_type === "kirim-barang" && (
                                <Badge className="bg-green-100 text-green-800 border-green-200 mb-2">
                                  📦 Kirim Barang
                                </Badge>
                              )}

                              {assignment.orders?.service_type === "titip-beli" && (
                                <Badge className="bg-blue-100 text-blue-800 border-blue-200 mb-2">
                                  🛒 Titip Beli
                                </Badge>
                              )}

                              <p className="text-sm text-muted-foreground mb-2">
                                Barang: <span className="font-medium">
                                  {assignment.orders.item_name}
                                </span>
                              </p>

                              {assignment.orders?.item_image_url && (
                                <img
                                  src={assignment.orders.item_image_url}
                                  alt={assignment.orders.item_name}
                                  className="mt-2 w-32 h-32 object-cover rounded-lg border"
                                />
                              )}

                              {assignment.orders?.service_type === "kirim-barang" &&
                                    assignment.orders?.item_photo && (
                                      <img
                                        src={assignment.orders.item_photo}
                                        alt={assignment.orders.item_name}
                                        className="mt-2 w-32 h-32 object-cover rounded-lg border"
                                      />
                                  )}

                                <p className="text-sm text-muted-foreground">
                                  Total Order: {formatPrice(assignment.orders.total_amount)}
                                </p>
                              </>
                            )}
                            
                            <div className="grid grid-cols-2 gap-2 mb-2">
                              <div className="text-xs text-muted-foreground flex items-center gap-1">
                                <Store className="w-3 h-3" />
                                <span className="font-medium">
                                  {assignment.pos_partners?.business_name || 'Mitra Pos'}
                                </span>
                              </div>
                            </div>
                            
                            <p className="text-lg font-bold text-primary">
                              {formatPrice(assignment.commission)}
                            </p>
                          </div>
                          <div className="text-right">
                            <div className="space-y-2">
                              {assignment.status === "assigned" && (
  <div className="flex flex-col items-start gap-1">
    <Button
      size="sm"
      className="bg-blue-600 hover:bg-blue-700 shadow-md"
      disabled={!isTravelerActive()}
      onClick={async () => {
      if (updatingId === assignment.id) return;

      if (!assignment.traveler_routes) {
        NotificationService.error(
          "Data tidak lengkap",
          "Rute perjalanan belum tersedia."
        );
        return;
      }

      if (!assignment.pos_partners) {
        NotificationService.error(
          "Data tidak lengkap",
          "Mitra Pos belum tersedia."
        );
        return;
      }

      console.log("Assignment:", assignment);
console.log("From:", assignment.traveler_routes?.from_lat, assignment.traveler_routes?.from_lng);
console.log("To:", assignment.pos_partners?.latitude, assignment.pos_partners?.longitude);
console.log("Vehicle:", assignment.vehicle_type);

      setUpdatingId(assignment.id);

      try {
        const vehicle = (assignment.vehicle_type ?? "mobil") as Vehicle;

        const eta = calculateETA(
          assignment.traveler_routes.travel_date,
          assignment.traveler_routes.from_lat,
          assignment.traveler_routes.from_lng,
          assignment.pos_partners.latitude,
          assignment.pos_partners.longitude,
          mapVehicleToEta(vehicle)
        );

        
        if (!eta) {
          NotificationService.error("Gagal menghitung ETA", "Data perjalanan tidak valid");
          return;
        }

        await updateTripStatus(
          assignment.id,
          "in_progress",
          assignment.order_id,
          eta,
          assignment
        );

      } catch (err: any) {
        NotificationService.error("Gagal memulai perjalanan", err.message);
      } finally {
        setUpdatingId(null);
      }
    }}
  >
    <Navigation className="w-3 h-3 mr-1" />
        Mulai Perjalanan
      </Button>

      {!isTravelerActive() && (
      <p className="text-xs text-red-500">
        🚫 Kamu belum dalam jadwal operasional
      </p>
    )}
  </div>
)}

{assignment.status === "arrived_at_pos" && assignment.orders?.barcode_code && assignment.orders.barcode_code.trim() !== "" ? (
  <div className="mt-2 flex flex-col items-start">
    <QRCodeCanvas
      value={assignment.orders.barcode_code}
      size={120}
      bgColor="#ffffff"
      fgColor="#000000"
      level="H"
    />
    <p className="text-xs text-muted-foreground mt-1">
      Tunjukkan QR ini ke Mitra POS
    </p>
  </div>
) : (
  <p className="text-xs text-muted-foreground italic">
    ⏳ QR muncul setelah kamu klik "Sampai di Pos"
  </p>
)}

{assignment.status === "in_progress" && (
  <Button
    size="sm"
    className="bg-purple-600 hover:bg-purple-700 shadow-md"
    onClick={() => {

      if (!assignment.traveler_routes || !assignment.pos_partners) {
  NotificationService.error(
    "Data tidak lengkap",
    "Route atau Mitra Pos belum tersedia."
  );
  return;
}

      const { latitude, longitude } = assignment.pos_partners;

       const vehicle = assignment.vehicle_type ?? "mobil";

      const eta = calculateETA(
        assignment.traveler_routes.travel_date,
        assignment.traveler_routes.from_lat,
        assignment.traveler_routes.from_lng,
        latitude,
        longitude,
        mapVehicleToEta(vehicle)
      );

      if (!eta) {
        NotificationService.error(
          "Gagal menghitung ETA",
          "Tanggal perjalanan tidak valid."
        );

        return;
      }

      updateTripStatus(
        assignment.id,
        "picked_up",
        assignment.order_id,
        eta
      );
    }}
  >
    <Package className="w-3 h-3 mr-1" />
    Ambil Barang
  </Button>
)}
{assignment.status === "picked_up" && (
  <Button
    size="sm"
    className="bg-purple-600 hover:bg-purple-700 shadow-md"
   onClick={() => {
  console.log("CLICKED PICKED_UP BUTTON");
  console.log("STATUS:", assignment.status);
  console.log("ROUTE:", assignment.traveler_routes);
  console.log("POS:", assignment.pos_partners);

  if (!assignment.traveler_routes || !assignment.pos_partners) {
    console.log("❌ DATA KOSONG");
    return;
  }

  updateTripStatus(
    assignment.id,
    "in_transit",
    assignment.order_id
  );
}}
  >
    <Navigation className="w-3 h-3 mr-1" />
    Dalam Perjalanan
  </Button>
)}
{assignment.status === "in_transit" && (
  <Button 
    size="sm" 
    className="bg-orange-600 hover:bg-orange-700 shadow-md"
    onClick={() => {
      updateTripStatus(
        assignment.id,
        "arrived_at_pos",
        assignment.order_id
      );
    }}
  >
    <Store className="w-3 h-3 mr-1" />
    Sampai di Pos
  </Button>
)}
                              <Button 
                                variant="outline" 
                                size="sm"
                                className="bg-white/20 backdrop-blur-md border border-white/20 hover:bg-white/30"
                                onClick={() => navigate(`/traveler/assignment-detail/${assignment.id}`)}
                              >
                                Lihat Detail
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="w-20 h-20 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <Route className="w-10 h-10 text-primary" />
                    </div>
                    <h3 className="text-xl font-medium text-foreground mb-2">Belum Ada Penugasan</h3>
                    <p className="text-muted-foreground mb-6">Belum ada penugasan perjalanan untuk Anda saat ini.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TravelerDashboardPage; 