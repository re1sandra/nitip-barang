import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Package, ArrowRight, LogOut, User, Plus, Clock, CheckCircle, XCircle, AlertCircle, CreditCard, RefreshCw, ShoppingBag, TrendingUp, Users, MapPin, Calendar, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import Avatar from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { CustomerDashboardService, SubscriptionPayload } from '@/lib/supabaseService';
import { supabase } from '@/lib/supabaseClient';
import { RealtimeService } from "@/services/realtimeService";
import { NotificationService } from "@/services/notificationService";
import { toast } from "sonner";
import QRCode from "react-qr-code";

// Definisikan tipe untuk data pengiriman
type Shipment = {
  id: string;
  customer_id: string;
  traveler_id?: string;
  pos_partner_id?: string;
  status: string;
  barcode?: string;
  customer_barcode?: string;
  escrow_status: string;
  arrived_at?: string;
  estimated_arrival?: string;
  item_name?: string;
  total_amount?: number;
  escrow_amount?: number;
  created_at: string;
  customer?: {
    id: string;
    name?: string;
    email?: string;
    photo_url?: string;
    avatar_url?: string;
    berat_fee?: number;    
    slot_fee?: number;        
    vehicle_multiplier?: number; 
    route_fee?: number;       
    post_fee?: number;       
    platform_fee?: number;    
  };
 traveler?: {
  id: string;
  user_id?: string;
  name?: string;
  photo_url?: string;
  avatar_url?: string;
};
  pos_partner?: {
    id: string;
    business_name?: string;
    address?: string;
    contact_phone?: string;
  };
  service?: {
    id: string;
    name?: string;
    description?: string;
  };
  payment?: {
    id?: string;
    amount?: number;
    status?: string;
    payment_method?: string;
    created_at?: string;
  };
};

const maxStatus = (oldStatus?: string, newStatus?: string): string => {
  if (!oldStatus) return newStatus || "";
  if (!newStatus) return oldStatus;

  const statusPriority = [
  "pending_payment",
  "paid_escrow",
  "confirmed",
  "picked_up",
  "in_transit",
  "scanned_at_pos",
  "arrived_at_pos",
  "waiting_verification",
  "completed"
];

  return statusPriority.indexOf(newStatus) > statusPriority.indexOf(oldStatus)
    ? newStatus
    : oldStatus;
};

  const normalizeStatus = (status?: string) => {
  if (!status) return "pending_payment";

  const s = status.toLowerCase();

  if (["pending_payment", "waiting_payment"].includes(s)) return "pending_payment";
  if (["paid_escrow"].includes(s)) return "paid_escrow"; // 🔥 mapping ke flow
  if (["confirmed"].includes(s)) return "confirmed";
  if (["picked_up"].includes(s)) return "picked_up";
  if (["in_transit"].includes(s)) return "in_transit";
  if (["scanned_at_pos"].includes(s)) return "scanned_at_pos";
  if (["arrived_at_pos"].includes(s)) return "arrived_at_pos";
  if (["waiting_verification"].includes(s)) return "waiting_verification";
  if (["completed"].includes(s)) return "completed";

  return s;
};

const isPaid = (s: Shipment) => {
  const shipmentStatus = (s.status || "").toLowerCase();

  return shipmentStatus !== "pending_payment";
};

const CustomerDashboardPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const customerName = user?.name || "Pengguna"
  
  const [stats, setStats] = useState({
    totalShipments: 0,
    activeShipments: 0,
    completedShipments: 0,
    totalSpent: "0",
    escrowBalance: "0"
  });
  
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isStatsLoading, setIsStatsLoading] = useState(false);
  const [isShipmentsLoading, setIsShipmentsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [statsInitialized, setStatsInitialized] = useState(false);
  const [shipmentsInitialized, setShipmentsInitialized] = useState(false);
  const [activities, setActivities] = useState< { message: string; time: string; type: string }[]>([]);
  const [pickupLoadingMap, setPickupLoadingMap] = useState<{ [key: string]: boolean }>({});

  const shipmentsCacheRef = useRef<any>(null);

  const recordActivity = useCallback(
  async (message: string, type: string, orderId?: string) => {
    if (!user?.id) return;

    try {
      await supabase.from("activities").insert({
        user_id: user.id,
        order_id: orderId ?? null,
        message,
        type,
        created_at: new Date().toISOString() // 🔥 penting
      });
    } catch (err) {
      console.error("Activity failed:", err);
    }
  },
  [user?.id]
);

// Tambahkan BARU di sini, misal di baris 50-an setelah tipe Shipment
const calculateTotalJasa = (shipment: Shipment) => {
  const beratFee = shipment.customer?.berat_fee || 0;
  const slotFee = shipment.customer?.slot_fee || 0;
  const baseFee = Math.max(beratFee, slotFee);

  const vehicleMultiplier = shipment.customer?.vehicle_multiplier || 1;
  const afterVehicle = baseFee * vehicleMultiplier;

  const routeFee = shipment.customer?.route_fee || 0;
  const postFee = shipment.customer?.post_fee || 0;
  const platformFee = shipment.customer?.platform_fee || 0;

  return afterVehicle + routeFee + postFee + platformFee;
};

  // Fungsi untuk timeout promise dengan retry
  const withTimeoutAndRetry = useCallback(async <T,>(
    promise: () => Promise<T>, 
    timeoutMs: number, 
    maxRetries = 2,
    timeoutError = new Error('Request timeout')
  ): Promise<T> => {
    let retries = 0;
    while (retries < maxRetries) {
      try {
        return await promise();
      } catch (error) {
        retries++;
        if (retries >= maxRetries) {
          console.log(`Request failed after ${maxRetries} retries:`, error);
          throw timeoutError;
        }
        console.log(`Request failed, retrying (${retries}/${maxRetries})...`);
        // Tunggu sebentar sebelum retry
        await new Promise(resolve => setTimeout(resolve, 1000 * retries));
      }
    }
    throw timeoutError;
  }, []);

  // Memuat statistik secara terpisah dengan cache
  const loadStats = useCallback(async () => {
    if (!user?.id) return;
    
    
    try {
      setIsStatsLoading(true);
      
      // Gunakan timeout yang lebih panjang dengan retry
      const statsData = await withTimeoutAndRetry(
        () => CustomerDashboardService.getCustomerStats(user.id),
        15000, // 15 detik timeout
        3 // 3 kali retry
      );
      
      setStats(statsData);
      setStatsInitialized(true);
    } catch (err: any) {
      console.error('Error loading stats:', err);
      // Tidak throw error, hanya log
      // Gunakan nilai default
      setStats({
        totalShipments: 0,
        activeShipments: 0,
        completedShipments: 0,
        totalSpent: "Rp 0",
        escrowBalance: "Rp 0"
      });
      setStatsInitialized(true);
    } finally {
      setIsStatsLoading(false);
    }
  }, [user?.id, withTimeoutAndRetry]);

  const loadActivities = useCallback(async () => {
  if (!user?.id) return;

  try {
    const { data, error } = await supabase
      .from("activities")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(50);

    if (error) throw error;

    if (data) {
      setActivities(
        data.map(a => ({
          message: a.message,
          type: a.type || "general",
          time: a.created_at
        }))
      );
    }
  } catch (err) {
    console.error("Error loading activities:", err);
  }
}, [user?.id]);

  // Memuat pengiriman secara terpisah dengan cache
  const loadShipments = useCallback(async () => {
    if (!user?.id) return;

    try {
      setIsShipmentsLoading(true);

      const shipmentsData = await withTimeoutAndRetry(
        () => CustomerDashboardService.getCustomerShipments(user.id),
        20000,
      );

const normalizedShipments = shipmentsData.map((s: any) => {
  const sortedTracking = (s.shipment_tracking || []).sort(
    (a: any, b: any) =>
      new Date(b.created_at).getTime() -
      new Date(a.created_at).getTime()
      
  );

  const mapTripStatusToShipment = (tripStatus?: string) => {
  if (!tripStatus) return "pending_payment";

  switch (tripStatus) {
    case "assigned":
      return "confirmed";
    case "picked_up":
      return "picked_up";
    case "in_progress":
      return "in_transit";
    case "arrived_at_pos":
      return "arrived_at_pos";
    case "completed":
      return "completed";
    default:
      return tripStatus;
  }
};

  const latestTracking = sortedTracking[0];
  let finalStatus = s.status;

if (s.trip_assignment?.status) {
  const mapped = mapTripStatusToShipment(s.trip_assignment.status);

  // 🚫 JANGAN override ke completed
  if (mapped !== "completed") {
    finalStatus = mapped;
  }
}
// 🔥 PRIORITAS 2: tracking
else if (latestTracking?.status) {
  finalStatus = maxStatus(s.status, latestTracking.status);
}

console.log("SHIPMENT DEBUG:", {
  shipment_status: s.status,
  tracking_status: latestTracking?.status,
});

  return {
    ...s,
    status: normalizeStatus(finalStatus),
    escrow_status: s.escrow_status,
    customer_barcode: s.customer_barcode, 
  };
});

      setShipments(normalizedShipments);
      recalculateStats(normalizedShipments);
      shipmentsCacheRef.current = normalizedShipments;
      setShipmentsInitialized(true);

    } catch (err: any) {
      console.error('Error loading shipments:', err);
      // Tampilkan error yang lebih user-friendly
      setError('Gagal memuat data pengiriman. Silakan coba lagi.');
      setShipmentsInitialized(true);
    } finally {
      setIsShipmentsLoading(false);
    }
  }, [user?.id, withTimeoutAndRetry]);

  // Memuat data dashboard dengan strategi yang lebih baik
  const loadDashboardData = useCallback(async () => {
    if (!user?.id) return;
    
    try {
      setIsLoading(true);
      setError(null);
      
     await Promise.allSettled([
  loadShipments(),
  loadActivities(),
  loadStats()
]);
    } catch (err: any) {
      console.error('Error loading dashboard data:', err);
      setError(err.message || 'Gagal memuat data dashboard');
    } finally {
      setIsLoading(false);
      setIsInitialized(true);
    }
  }, [user?.id, loadStats, loadShipments, loadActivities]);

  // Berlangganan perubahan pengiriman dengan RealtimeService
  useEffect(() => {
  if (!user?.id) return;

  loadDashboardData();

  const notificationChannel = supabase
    .channel(`notifications-${user.id}`)
    .on(
      "postgres_changes",
      {
        event: "INSERT",
        schema: "public",
        table: "notifications",
        filter: `user_id=eq.${user.id}`,
      },
      (payload) => {
        const newNotif = payload.new;

        NotificationService.success(
          newNotif.title,
          newNotif.message
        );
      }
    )
    .subscribe();
       
    const activitySubscription = RealtimeService.subscribe(
  `customer-activities-${user.id}`,
  'activities',
  `user_id=eq.${user.id}`,
  (payload) => {
    if (payload.eventType === 'INSERT') {
      const newActivity = payload.new;

      setActivities(prev => {
        const alreadyExists = prev.some(
          a => a.time === newActivity.created_at && a.message === newActivity.message
        );

        if (alreadyExists) return prev;

        return [
          {
            message: newActivity.message,
            time: newActivity.created_at,
            type: newActivity.type
          },
          ...prev
        ].slice(0, 50);
      });
    }
  }
);

const paymentSubscription = RealtimeService.subscribe(
  `customer-payments-${user.id}`,
  'payments',
  `customer_id=eq.${user.id}`,
  (payload) => {
    if (["UPDATE", "INSERT"].includes(payload.eventType)) {

      setShipments(prev => {
  const updated = prev.map(s =>
    s.id === payload.new.shipment_id
      ? {
          ...s,
          escrow_status: payload.new.escrow_status ?? s.escrow_status
        }
      : s
  );

  recalculateStats(updated);
  return updated;
});
    }
  }
);

  const trackingSubscription = RealtimeService.subscribe(
  `customer-tracking-${user.id}`,
  'shipment_tracking',
  `shipment_id=not.is.null`,
  (payload) => {
    if (["INSERT", "UPDATE"].includes(payload.eventType)) {
      setShipments(prev => {
        const updated = prev.map(s => {
          if (s.id !== payload.new.shipment_id) return s;

          const newStatus = normalizeStatus(payload.new.status);

          return {
            ...s,
            status: maxStatus(s.status, newStatus), // ✅ FIX DI SINI
          };
        });

        recalculateStats(updated);
        return updated;
      });
    }
  }
);
    
   return () => {
  paymentSubscription.unsubscribe();
  activitySubscription.unsubscribe();
  trackingSubscription.unsubscribe();
  notificationChannel.unsubscribe();
};
  }, [user?.id, recordActivity, loadDashboardData]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending_payment":
        return <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200"><Clock className="w-3 h-3 mr-1" />Menunggu Pembayaran</Badge>;
      case "confirmed":
        return <Badge className="bg-blue-100 text-blue-800 border-blue-200"><Package className="w-3 h-3 mr-1" />Dikonfirmasi</Badge>;
      case "picked_up":
        return <Badge className="bg-orange-100 text-orange-800 border-orange-200"><Package className="w-3 h-3 mr-1" />Diambil</Badge>;
      case "in_transit":
        return <Badge className="bg-purple-100 text-purple-800 border-purple-200"><Package className="w-3 h-3 mr-1" />Dalam Perjalanan</Badge>;
      case "arrived_at_pos":
        return <Badge className="bg-green-100 text-green-800 border-green-200"><Package className="w-3 h-3 mr-1" />Di Pos</Badge>;
      case "waiting_verification":
        return <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200"><Clock className="w-3 h-3 mr-1" />Menunggu Verifikasi Admin</Badge>;
      case "scanned_at_pos":
        return <Badge className="bg-indigo-100 text-indigo-800 border-indigo-200"><Package className="w-3 h-3 mr-1" />Diproses di Pos</Badge>;
      case "completed":
        return <Badge className="bg-gray-100 text-gray-800 border-gray-200"><CheckCircle className="w-3 h-3 mr-1" />Selesai</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };


  const getEscrowBadge = (status?: string) => {
    if (!status) return null;
    
    switch (status) {
      case "pending":
        return <Badge variant="outline" className="text-orange-600 border-orange-600"><CreditCard className="w-3 h-3 mr-1" />Menunggu Pembayaran</Badge>;
      case "held":
        return <Badge variant="outline" className="text-blue-600 border-blue-600"><AlertCircle className="w-3 h-3 mr-1" />Dana Ditahan</Badge>;
      case "arrived_at_pos":
        return <Badge variant="outline" className="text-green-600 border-green-600"><CheckCircle className="w-3 h-3 mr-1" />Menunggu Pengambilan</Badge>;
      case "released":
        return <Badge variant="outline" className="text-gray-600 border-gray-600"><CheckCircle className="w-3 h-3 mr-1" />Dana Dicairkan</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  // Fungsi untuk melihat detail pesanan
  const viewOrderDetail = (orderId: string) => {
    navigate(`/order-detail/${orderId}`);
  };

  const makePayment = async (orderId: string) => {
  await recordActivity(
    "Customer membuka halaman pembayaran",
    "payment_start",
    orderId
  );

  navigate(`/payment?shipment_id=${orderId}`);
};

  // Fungsi untuk retry loading data
  const retryLoading = () => {
    setError(null);
    shipmentsCacheRef.current = null;
    setStatsInitialized(false);
    setShipmentsInitialized(false);
    setIsInitialized(false);
    loadDashboardData();
  };

  const formatPrice = (price?: number) => {
    if (!price) return "Rp 0";
    return `Rp ${price.toLocaleString('id-ID')}`;
  };
  
const recalculateStats = (shipments: Shipment[]) => {
  if (!shipments || shipments.length === 0) return;

  let totalShipments = shipments.length;
  let activeShipments = 0;
  let completedShipments = 0;
  let totalSpent = 0;
  let escrowBalance = 0;

  shipments.forEach((s) => {
    const status = normalizeStatus(s.status);
    const escrowStatus = (s.escrow_status || "").toLowerCase();

    const amount =
      Number(s.total_amount) ||
      Number(s.payment?.amount) ||
      calculateTotalJasa(s) ||
      0;

    // ❌ belum bayar
    if (status === "pending_payment") return;

    // =========================
    // ✅ UANG SUDAH CAIR
    // =========================
    if (escrowStatus === "released") {
      completedShipments++;
      totalSpent += amount;
      return;
    }

    const isFinished = status === "completed";

    if (isFinished && escrowStatus !== "released") {
      activeShipments++;
      escrowBalance += amount;
      return;
    }

    // =========================
    // 🔥 SEMUA SELAIN ITU = ESCROW
    // =========================
    activeShipments++;
    escrowBalance += amount;
  });

  setStats({
    totalShipments,
    activeShipments,
    completedShipments,
    totalSpent: formatPrice(totalSpent),
    escrowBalance: formatPrice(escrowBalance),
  });
};

  if (!user || (isLoading && !isInitialized)) {
    return (
      <div className="relative min-h-screen overflow-hidden via-blue-300 to-secondary/40">
        {/* Elemen Dekoratif Belakang */}
        <div className="absolute top-0 -left-4 w-72 h-72 bg-secondary/20 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
        <div className="absolute top-0 -right-4 w-72 h-72 bg-blue-400/20 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-20 w-72 h-72 bg-primary/20 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>

        <div className="relative z-10 flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-foreground">Memuat data dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden via-blue-300 to-secondary/40">
      {/* Elemen Dekoratif Belakang */}
      <div className="absolute top-0 -left-4 w-72 h-72 bg-secondary/20 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
      <div className="absolute top-0 -right-4 w-72 h-72 bg-blue-400/20 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
      <div className="absolute -bottom-8 left-20 w-72 h-72 bg-primary/20 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>

      <div className="relative z-10">
        {/* Header Section */}
        <div className="bg-white/10 backdrop-blur-lg border-b border-white/20">
          <div className="container-custom section-padding py-8">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              {/* User Welcome Section */}
              <div className="flex items-center gap-4">
                <div className="relative">
                  <Avatar
                    src={(user as any)?.avatar_url || (user as any)?.photo_url}
                    alt={customerName}
                    size="xl"
                    className="border-2 border-white/20"
                    fallback={customerName}
                  />
                  <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                    <CheckCircle className="w-3 h-3 text-white" />
                  </div>
                </div>
                <div>
                  <h1 className="text-3xl md:text-4xl font-black text-foreground">Dashboard Customer</h1>
                  <p className="text-muted-foreground text-lg">Selamat datang kembali, <span className="font-bold text-foreground">{customerName}</span>!</p>
                </div>
              </div>
              
              {/* Action Buttons */}
              <div className="flex flex-wrap gap-3">
                <Button
                    onClick={async () => {
                      await recordActivity(
                        "Customer membuka halaman Kirim Barang",
                        "open_send_package"
                      );

                      navigate("/send-package");
                    }}
                    className="btn-gradient border-0 shadow-lg"
                  >
                  <Plus className="w-4 h-4 mr-2" />
                  Kirim Barang
                </Button>
                         
                <Button onClick={() => navigate("/titip-beli")} className="bg-black/90 backdrop-blur-md border border-white/20 shadow-lg hover:bg-white/30">
                  <Package className="w-4 h-4 mr-2" />
                  Titip Beli
                </Button>
                <Button variant="outline" onClick={() => navigate("/")} className="bg-white/20 backdrop-blur-md border border-white/20 shadow-lg hover:bg-white/30">
                  <LogOut className="w-4 h-4 mr-2" />
                  Keluar
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="container-custom section-padding py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column - Stats and Escrow */}
            <div className="space-y-6">
              {/* Stats Card */}
              <div className="bg-white/10 backdrop-blur-lg rounded-3xl shadow-xl p-6 border border-white/20">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="font-bold text-xl text-foreground flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-primary" />
                    Statistik Pengiriman
                  </h3>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    disabled={isStatsLoading}
                    className="text-primary hover:bg-white/10"
                  >
                    <RefreshCw className={`w-4 h-4 ${isStatsLoading ? 'animate-spin' : ''}`} />
                  </Button>
                </div>
                
                {error ? (
                  <div className="bg-red-50/80 p-4 rounded-2xl text-sm text-red-800 mb-4 border border-red-200/50 backdrop-blur-sm">
                    <div className="flex items-center gap-2 mb-2">
                      <XCircle className="w-5 h-5" />
                      <span className="font-medium">Terjadi Kesalahan</span>
                    </div>
                    <p>{error}</p>
                    <Button variant="outline" size="sm" className="mt-3 bg-white/80" onClick={retryLoading}>
                      Coba Lagi
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="bg-white/10 backdrop-blur-sm p-4 rounded-2xl border border-white/20">
                      <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">Total Pengiriman</span>
                        <span className="font-black text-2xl text-primary">{stats.totalShipments}</span>
                      </div>
                    </div>
                    <div className="bg-blue-50/50 backdrop-blur-sm p-4 rounded-2xl border border-blue-200/50">
                      <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">Sedang Proses</span>
                        <span className="font-bold text-xl text-blue-600">{stats.activeShipments}</span>
                      </div>
                    </div>
                    <div className="bg-green-50/50 backdrop-blur-sm p-4 rounded-2xl border border-green-200/50">
                      <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">Selesai</span>
                        <span className="font-bold text-xl text-green-600">{stats.completedShipments}</span>
                      </div>
                    </div>
                    <div className="bg-purple-50/50 backdrop-blur-sm p-4 rounded-2xl border border-purple-200/50">
                      <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">Total Pengeluaran</span>
                        <span className="font-bold text-xl text-purple-600">{stats.totalSpent}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
              
              {/* Escrow Info Card */}
              <div className="bg-white/10 backdrop-blur-lg rounded-3xl shadow-xl p-6 border border-white/20">
                <h3 className="font-bold text-xl text-foreground mb-4 flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-primary" />
                  Info Escrow
                </h3>
                <div className="space-y-3">
                  <div className="bg-orange-50/50 backdrop-blur-sm p-4 rounded-2xl border border-orange-200/50">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Dana Ditahan</span>
                      <span className="font-bold text-xl text-orange-600">{stats.escrowBalance}</span>
                    </div>
                  </div>
                  <div className="bg-blue-50/50 backdrop-blur-sm p-4 rounded-2xl text-sm text-blue-800 border border-blue-200/50">
                    <p className="font-medium mb-2 flex items-center gap-2">
                      <Shield className="w-4 h-4" />
                      Keamanan Transaksi
                    </p>
                    <p>Dana Anda aman di escrow dan akan dicairkan setelah barang berhasil diambil.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN */}
            <div className="lg:col-span-2 space-y-6">

              {/* ================= ACTIVITY SECTION ================= */}
              <div className="bg-white/10 backdrop-blur-lg rounded-3xl shadow-xl p-6 border border-white/20">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-bold text-xl text-foreground flex items-center gap-2">
                    <Clock className="w-5 h-5 text-primary" />
                    Aktivitas Terbaru
                  </h3>
                </div>

                {activities.length > 0 ? (
                  <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2">
                    {activities.map((activity, index) => (
                      <div
                        key={index}
                        className="flex items-start gap-3 p-4 bg-white/10 rounded-2xl border border-white/20"
                      >
                        <div className="w-2 h-2 mt-2 rounded-full bg-primary"></div>

                        <div className="flex-1">
                          <p className="text-sm font-medium text-foreground">
                            {activity.message}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {new Date(activity.time).toLocaleString("id-ID")}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground text-sm">
                    Belum ada aktivitas.
                  </div>
                )}
              </div>

              {/* ================= SHIPMENTS SECTION ================= */}
              <div className="bg-white/10 backdrop-blur-lg rounded-3xl shadow-xl p-6 border border-white/20">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="font-bold text-xl text-foreground flex items-center gap-2">
                    <Package className="w-5 h-5 text-primary" />
                    Riwayat Pengiriman
                  </h3>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        shipmentsCacheRef.current = null;
                        setShipmentsInitialized(false);
                        loadShipments();
                      }}
                      disabled={isShipmentsLoading}
                      className="text-primary hover:bg-white/10"
                    >
                      <RefreshCw
                        className={`w-4 h-4 ${
                          isShipmentsLoading ? "animate-spin" : ""
                        }`}
                      />
                    </Button>

                    <Button
                    variant="ghost"
                    size="sm"
                    className="text-primary hover:bg-white/10"
                    onClick={() => navigate("/orders")}
                  >
                    Lihat Semua
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                  </div>
                </div>

                {isShipmentsLoading && !shipmentsInitialized ? (
                  <div className="flex justify-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                  </div>
                ) : shipments.length > 0 ? (
                  <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
                    {shipments.map((shipment) => (
                      <div
                        key={shipment.id}
                        className="bg-white/10 backdrop-blur-sm p-5 rounded-2xl border border-white/20 hover:bg-white/20 transition-all"
                      >
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <div className="flex items-center gap-2 mb-2">
                                {/* ✅ ID PEMESANAN */}
                                <span className="font-semibold text-lg text-primary">
                                  #{shipment.id.slice(0, 8).toUpperCase()}
                                </span>

                                {/* ✅ STATUS DI SEBELAHNYA */}
                                {getStatusBadge(shipment.status)}
                                {getEscrowBadge(shipment.escrow_status)}
                              </div>
                            </div>

                            {shipment.item_name && (
                              <p className="text-sm text-muted-foreground mb-2">
                                Barang:{" "}
                                <span className="font-medium">
                                  {shipment.item_name}
                                </span>
                              </p>
                            )}

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                              {shipment.traveler && (
                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
  <Avatar
    src={
      shipment.traveler?.photo_url ||
      shipment.traveler?.avatar_url
    }
    alt={shipment.traveler?.name || "Traveler"}
    size="sm"
    fallback={shipment.traveler?.name || "T"}
  />
  <span>
    Traveler:{" "}
    <span className="font-medium">
      {shipment.traveler?.name || "Belum ada"}
    </span>
  </span>
</div>
                              )}

                              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                <MapPin className="w-3 h-3" />
                                Mitra Pos:{" "}
                                <span className="font-medium">
                                  {shipment.pos_partner?.business_name || "Belum ditentukan"}
                                </span>
                              </div>
                              </div>

                           <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
                                <Calendar className="w-3 h-3" />
                                <span>
                                  {new Date(
                                    shipment.created_at
                                  ).toLocaleDateString("id-ID")}
                                </span>
                              </div>

                              {shipment.status !== "released" &&
shipment.escrow_status !== "released" &&
shipment.status === "arrived_at_pos" && (
                                <div className="text-xs text-green-700 mt-1">
                                  Tiba di pos pada:{" "}
                                  <span className="font-medium">
                                    {shipment.estimated_arrival ? (
  new Date(shipment.estimated_arrival).toLocaleString("id-ID")
) : (
  "Belum tersedia"
)}
                                  </span>
                                </div>
                              )}

                           <p className="text-lg font-bold text-primary">
                            {formatPrice(shipment.total_amount)}
                          </p>
                          </div>

                          <div className="text-right">
                            <div className="space-y-2">
                              {shipment.status === "pending_payment" && (
                                <Button
                                  size="sm"
                                  className="btn-gradient border-0 shadow-md"
                                  onClick={() => makePayment(shipment.id)}
                                >
                                  Bayar Sekarang
                                </Button>
                              )}
                              
                              {shipment.status === "arrived_at_pos" || shipment.status === "waiting_verification" ? (
                                  <div className="mt-2">
                                    <p className="text-xs text-green-600 mb-1">Barcode Pengambilan:</p>
                                   {shipment.customer_barcode ? (
  <QRCode 
  value={shipment.customer_barcode} 
  size={140} 
/>
) : (
                                      <span className="text-gray-400 text-xs">Belum tersedia</span>
                                    )}
                                  </div>
                                ) : null}

                              <Button
                                variant="outline"
                                size="sm"
                                className="bg-white/20 backdrop-blur-md border border-white/20 hover:bg-white/30"
                                onClick={() =>
                                  viewOrderDetail(shipment.id)
                                }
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
                      <Package className="w-10 h-10 text-primary" />
                    </div>

                    <h3 className="text-xl font-medium text-foreground mb-2">
                      Belum Ada Pengiriman
                    </h3>

                    <p className="text-muted-foreground mb-6">
                      Anda belum melakukan pengiriman barang apa pun.
                    </p>

                    <Button
                      onClick={() => navigate("/send-package")}
                      className="btn-gradient border-0 shadow-lg"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Kirim Barang Pertama
                    </Button>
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

export default CustomerDashboardPage;