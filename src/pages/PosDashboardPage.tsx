// src/pages/PosDashboardPage.tsx
import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from '@/contexts/AuthContext';
import { Store, ArrowRight, LogOut, User, Package, DollarSign, CheckCircle, Clock, MapPin, AlertCircle, RefreshCw, Map, Navigation, Route, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import Avatar from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { supabase } from '@/lib/supabaseClient';
import { RealtimeService } from "@/services/realtimeService";
import { NotificationService } from "@/services/notificationService";
import { useRef } from 'react';

// Definisikan tipe data
interface PosPartner {
  id: string;
  user_id: string;
  business_name: string;
  address: string;
  city: string;
  latitude: number;
  longitude: number;
  contact_person?: string;
  phone?: string;
  email?: string;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
}

interface TripAssignment {
  id: string;
  order_id: string;
  traveler_id: string;
  route_id: string;
  pos_id: string;
  status: string;
  commission: number;
  pos_fee: number | null
  total_jasa: number | null
  platform_fee?: number;
  is_escrow_released?: boolean; 
  scanned_at?: string;
  customer_scanned_at?: string;
  pickup_proof_url?: string;
  delivery_proof_url?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  // Data dari relasi
  orders?: {
    id: string;
    order_number: string;
    item_name: string;
    item_photo: string;
    status: string;
    total_amount: number;
    customer_id: string;
    item_image_url?: string | null;
    created_at: string;
  };
  traveler_routes?: {
    id: string;
    from_city: string;
    to_city: string;
    travel_date: string;
  };
 travelers?: {
  id: string;
  profiles?: {
  id: string;
  name: string;
  email: string;
  photo_url?: string;
  avatar_url?: string;
};
};
  pos_partners?: {
    id: string;
    business_name: string;
    address: string;
    city: string;
    latitude: number;
    longitude: number;
  };
  // Tambahkan field untuk lokasi
  current_location?: {
    latitude: number;
    longitude: number;
    timestamp: string;
    address?: string;
  };
  last_location_update?: string;
  estimated_arrival_time?: string;
}

const PosDashboardPage = () => {
  const navigate = useNavigate();
  const { user, status  } = useAuth();
  const posName = user?.name || "Mitra Pos";
  
  const [assignments, setAssignments] = useState<TripAssignment[]>([]);
  const [posInfo, setPosInfo] = useState<PosPartner | null>(null);
  const [commissionStats, setCommissionStats] = useState({ 
    total: "Rp 0", 
    thisMonth: "Rp 0", 
    transactions: 0,
    pendingRelease: "Rp 0"
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedAssignment, setSelectedAssignment] = useState<TripAssignment | null>(null);
  const [showLocationModal, setShowLocationModal] = useState(false);
const fileInputRef = useRef<HTMLInputElement>(null);
const inputRef = useRef<HTMLInputElement>(null);
const [barcode, setBarcode] = useState("");
const [proofFiles, setProofFiles] = useState<Record<string, File>>({});

const createTripAssignment = async (
  orderId: string,
  travelerId: string,
  posId: string,
  totalJasa: number
) => {
  try {
    const platformFee = Math.round(totalJasa * 0.2)
    const posFee = Math.round(totalJasa * 0.1)
    const travelerFee = totalJasa - platformFee - posFee

    const { data, error } = await supabase
      .from('trip_assignments')
      .insert({
        order_id: orderId,
        traveler_id: travelerId,
        pos_id: posId,
        total_jasa: totalJasa,
        platform_fee: platformFee,
        pos_fee: posFee,
        commission: travelerFee,
        status: "assigned"
      })
      .select()
      .single()

    if (error) throw error

    return data
  } catch (err) {
    console.error(err)
  }
}

  // Fungsi untuk memuat data POS
  const loadPosData = useCallback(async () => {
    if (!user?.id) return;
    
    try {
      setIsLoading(true);
      setError(null);
      
      const { data: posData, error: posError } = await supabase
        .from('pos_partners')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();
      
      if (posError && posError.code !== 'PGRST116') {
        throw posError;
      }
      
      setPosInfo(posData);
      console.log("POS INFO:", posData);
      console.log("USER LOGIN:", user?.id);

    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, [user?.id]);

  const loadCommissionStats = useCallback(async () => {
  if (!posInfo?.id) return;

  try {
    const { data, error } = await supabase
      .from("trip_assignments")
      .select("pos_fee, status, created_at, is_escrow_released") // ✅ FIX
      .eq("pos_id", posInfo.id);

    if (error) throw error;

    const assignments = data ?? [];

    // ✅ FILTER COMPLETED
    const completed = assignments.filter(
      a => a.status === "completed"
    );

    // ✅ ESCROW RELEASED
    const released = assignments.filter(
      a => a.status === "completed" && a.is_escrow_released
    );

    const total = released.reduce(
      (sum, a) => sum + Number(a.pos_fee || 0),
      0
    );

    const now = new Date();

    const thisMonth = released
      .filter(a => {
        const d = new Date(a.created_at);
        return (
          d.getMonth() === now.getMonth() &&
          d.getFullYear() === now.getFullYear()
        );
      })
      .reduce((sum, a) => sum + Number(a.pos_fee || 0), 0);

    const pending = assignments
      .filter(a => a.is_escrow_released !== true)
      .reduce((sum, a) => sum + Number(a.pos_fee || 0), 0);

    setCommissionStats({
      total: `Rp ${total.toLocaleString("id-ID")}`,
      thisMonth: `Rp ${thisMonth.toLocaleString("id-ID")}`,
      transactions: completed.length, // ✅ FIX
      pendingRelease: `Rp ${pending.toLocaleString("id-ID")}`
    });

  } catch (err) {
    console.error(err);
  }
}, [posInfo?.id]);

const updateAssignmentState = (updated: TripAssignment) => {
  setAssignments(prev =>
    prev.map(a =>
      a.id === updated.id
        ? { ...a, ...a, ...updated } // jangan override scanned_at lama
        : a
    )
  );
};

const handleScanAndSync = async (value: string) => {
  try {
    let order: any = null;

    // =========================
    // 🔍 CEK BARCODE TRAVELER
    // =========================
    const { data: travelerOrder } = await supabase
      .from("orders")
      .select("id, customer_id")
      .eq("barcode_code", value)
      .maybeSingle();

    if (travelerOrder) {
      order = travelerOrder;
    } else {
      // =========================
      // 🔍 CEK BARCODE CUSTOMER
      // =========================
      const { data: customerOrder } = await supabase
        .from("orders")
        .select("id, customer_id")
        .eq("customer_barcode", value)
        .maybeSingle();

      if (customerOrder) {
        order = customerOrder;
      }
    }

    if (!order) {
      return NotificationService.error("❌ Barcode tidak valid");
    }

    const assignment = assignments.find(a => a.order_id === order.id);
    if (!assignment) {
      return NotificationService.error("❌ Order tidak ditemukan di POS ini");
    }

    const now = new Date().toISOString();

    // =========================
    // ✅ STEP 1: SCAN TRAVELER
    // =========================
    if (!assignment.scanned_at) {
      await supabase
        .from("trip_assignments")
        .update({
          status: "arrived_at_pos",
          scanned_at: now
        })
        .eq("id", assignment.id);

      updateAssignmentState({
        ...assignment,
        status: "arrived_at_pos",
        scanned_at: now
      });

      return NotificationService.success("✅ Barang diterima dari traveler");
    }

    // =========================
    // ✅ STEP 2: SCAN CUSTOMER
    // =========================
    if (!assignment.customer_scanned_at) {
      await supabase
        .from("trip_assignments")
        .update({
          customer_scanned_at: now
        })
        .eq("id", assignment.id);

      updateAssignmentState({
        ...assignment,
        customer_scanned_at: now
      });

      return NotificationService.success("✅ Customer sudah ambil barang");
    }

    // =========================
    // ❌ SUDAH SEMUA
    // =========================
    return NotificationService.info("⚠️ Barcode sudah lengkap discan");

  } catch (err: any) {
    NotificationService.error("Scan error", err.message);
  }
};

  const loadAssignments = useCallback(async () => {
  if (!posInfo?.id) return;

  try {
    const { data, error } = await supabase
  .from('trip_assignments')
  .select(`
  id,
  order_id,
  status,
  pos_id,
  pos_fee,
  total_jasa,
  is_escrow_released,
  estimated_arrival_time,
  scanned_at,
  customer_scanned_at,
  created_at,
  orders (
    id,
    order_number,
    item_name,
     item_photo,
    status,
    total_amount,
    customer_id,
     item_image_url,
    created_at
  ),
  traveler_routes (
    id,
    from_city,
    to_city,
    travel_date
  ),
  travelers (
    id,
    profiles (
      id,
      name,
      email,
      photo_url,
      avatar_url
    )
  )
`)
  .eq('pos_id', posInfo.id)
  .order('created_at', { ascending: false });

if (error) throw error;

const assignmentsWithPos = (data || []).map((assignment: any) => ({
  ...assignment,
  total_jasa: Number(assignment.total_jasa) || 0,
  pos_fee: Number(assignment.pos_fee || 0),
  scanned_at: assignment.scanned_at, // ⚡ pastikan ini ikut
  travelers: assignment.travelers
    ? {
        id: assignment.travelers.id,
        profiles: assignment.travelers.profiles
      }
    : undefined,
  orders: assignment.orders || null,
  traveler_routes: assignment.traveler_routes || null,
  pos_partners: {
    id: posInfo.id,
    business_name: posInfo.business_name,
    address: posInfo.address,
    city: posInfo.city,
    latitude: posInfo.latitude,
    longitude: posInfo.longitude
  }
}));
console.log("POS ID:", posInfo?.id);

    console.log("Assignments Data:", data);
console.log("Mapped Assignments:", assignmentsWithPos);

    setAssignments(assignmentsWithPos);
  } catch (err: any) {
    console.error('Error loading assignments:', err);
    setError(err.message || 'Gagal memuat data penugasan');
  }
}, [posInfo?.id]);

useEffect(() => {
  if (!user?.id) return;

  const walletChannel = supabase
    .channel('wallet-pos')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'wallets',
        filter: `user_id=eq.${user.id}`
      },
      loadCommissionStats
    )
    .subscribe();

  const transactionChannel = supabase
    .channel('wallet-transactions-pos')
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'wallet_transactions',
        filter: `user_id=eq.${user.id}`
      },
      loadCommissionStats
    )
    .subscribe();

  return () => {
    supabase.removeChannel(walletChannel);
    supabase.removeChannel(transactionChannel);
  };
}, [user?.id, loadCommissionStats]);

useEffect(() => {
  loadPosData();
}, [loadPosData]);

  useEffect(() => {
  if (!posInfo?.id) return;

  loadAssignments();
  loadCommissionStats();
}, [posInfo?.id]);


  useEffect(() => {
    if (!user?.id) return;

    const channel = supabase
      .channel(`pos-notif-${user.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${user.id}`
        },
        (payload) => {
          NotificationService.success(
            payload.new.title,
            payload.new.message
          );
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id]);

  useEffect(() => {
    if (!posInfo?.id) return;

    const assignmentSubscription = RealtimeService.subscribe(
  `pos-assignments-${posInfo.id}`,
  'trip_assignments',
  `pos_id=eq.${posInfo.id}`,
  (payload) => {
    setAssignments(prevAssignments => {
      const updated = payload.new;

      switch (payload.eventType) {
        case 'INSERT':
          if (prevAssignments.some(a => a.id === updated.id)) return prevAssignments;
          return [
            {
              ...updated,
              pos_partners: {
                id: posInfo.id,
                business_name: posInfo.business_name,
                address: posInfo.address,
                city: posInfo.city,
                latitude: posInfo.latitude,
                longitude: posInfo.longitude
              }
            },
            ...prevAssignments
          ];

        case 'UPDATE':
  return prevAssignments.map(a =>
    a.id === updated.id
      ? { ...a, ...updated, scanned_at: updated.scanned_at || a.scanned_at }
      : a
  );

        case 'DELETE':
          return prevAssignments.filter(a => a.id !== payload.old.id);

        default:
          return prevAssignments;
      }
    });

    loadCommissionStats();

    // Notifikasi
    if (payload.eventType === 'UPDATE' && payload.old?.status !== payload.new?.status) {
      const newStatus = payload.new.status;
      switch (newStatus) {
        case 'assigned':
          NotificationService.success('Penugasan baru', 'Anda mendapatkan penugasan baru');
          break;
        case 'in_progress':
          NotificationService.info('Perjalanan dimulai', 'Traveler telah memulai perjalanan');
          break;
        case 'arrived_at_pos':
          NotificationService.success('Barang telah tiba', 'Barang telah tiba di lokasi Anda');
          break;
        case 'completed':
          NotificationService.success('Penugasan selesai!','Menunggu admin untuk mencairkan escrow.');
          break;
        default:
          NotificationService.info('Status penugasan diperbarui', `Status penugasan berubah menjadi: ${newStatus}`);
      }
    }
  }
);

    return () => {
      assignmentSubscription.unsubscribe();
    };
  }, [posInfo?.id, loadCommissionStats]);

  const confirmCustomerPickup = async (
  assignment: TripAssignment,
  proofFile?: File
) => {
  try {

    // ✅ 1. VALIDASI DULU (PALING ATAS)
    if (
  assignment.status !== "arrived_at_pos" ||
  !assignment.scanned_at
) {
  NotificationService.error("❌ Harus scan barcode terlebih dahulu");
  return;
}

    if (!assignment.scanned_at) {
  return NotificationService.error("❌ Barang belum discan dari traveler");
}

if (!assignment.customer_scanned_at) {
  return NotificationService.error("❌ Customer belum scan barcode");
}

    let proofUrl: string | null = null;

    // ✅ 2. UPLOAD FOTO
    if (proofFile) {
      const { data, error: uploadError } = await supabase.storage
        .from('delivery-proofs')
        .upload(
          `pos/${assignment.id}/${Date.now()}-${proofFile.name}`,
          proofFile,
          { cacheControl: '3600', upsert: true }
        );

      if (uploadError) throw uploadError;

      const { data: publicUrlData } = supabase.storage
        .from('delivery-proofs')
        .getPublicUrl(data.path);

      proofUrl = publicUrlData.publicUrl;
    }

    // ✅ 3. UPDATE TRIP
    await supabase
      .from("trip_assignments")
      .update({ 
        status: "completed",
        delivery_proof_url: proofUrl
      })
      .eq("id", assignment.id);

    // ✅ 4. UPDATE ORDER
    await supabase
      .from("orders")
      .update({ 
        status: "completed",
        customer_proof_photo: proofUrl
      })
      .eq("id", assignment.order_id);

 await loadCommissionStats();
 
    NotificationService.success(
      "Barang diambil",
      "Bukti tersimpan & dana diproses"
    );

  } catch (err: any) {
    console.error(err);
    NotificationService.error("Gagal Upload Bukti", err.message);
  }
};

const confirmItemArrival = async (
  assignmentId: string,
  orderId: string
) => {
  try {
    const { error: assignmentError } = await supabase
      .from("trip_assignments")
      .update({ status: "arrived_at_pos" })
      .eq("id", assignmentId);

    if (assignmentError) throw assignmentError;

    // update order juga (optional tapi bagus)
    const { error: orderError } = await supabase
      .from("orders")
      .update({ status: "arrived_at_pos" })
      .eq("id", orderId);

    if (orderError) throw orderError;

    setAssignments(prev =>
      prev.map(a =>
        a.id === assignmentId
          ? { ...a, status: "arrived_at_pos" }
          : a
      )
    );

    NotificationService.success(
      "Barang tiba di pos",
      "Menunggu customer mengambil barang"
    );

  } catch (err: any) {
    console.error("CONFIRM ARRIVAL ERROR:", err);
    NotificationService.error("Gagal", err.message);
  }
};

  const calculateETA = (minutesFromNow: number) => {
  const eta = new Date();
  eta.setMinutes(eta.getMinutes() + minutesFromNow);
  return eta.toISOString();
};

const calculatePosFee = (totalJasa?: number) => {
  if (!totalJasa) return 0;
  return Math.round(totalJasa * 0.1);
};

const setETA = async (assignmentId: string) => {
  const eta = calculateETA(30); // contoh 30 menit dari sekarang
  const { error } = await supabase
    .from('trip_assignments')
    .update({ estimated_arrival_time: eta })
    .eq('id', assignmentId);

  if (!error) {
    setAssignments(prev =>
      prev.map(a => a.id === assignmentId ? { ...a, estimated_arrival_time: eta } : a)
    );
  }
};
  // Fungsi untuk melihat detail lokasi
  const viewLocationDetails = (assignment: TripAssignment) => {
    setSelectedAssignment(assignment);
    setShowLocationModal(true);
  };

  // Fungsi untuk mendapatkan status lokasi
  const getLocationStatus = (assignment: TripAssignment) => {
    if (!assignment.current_location) {
      return <Badge className="bg-gray-100 text-gray-800 border-gray-200">Lokasi Tidak Tersedia</Badge>;
    }
    
    if (!assignment.last_location_update) {
      return <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">Lokasi Kadaluarsa</Badge>;
    }
    
    const now = new Date();
    const lastUpdate = new Date(assignment.last_location_update);
    const hoursSinceUpdate = (now.getTime() - lastUpdate.getTime()) / (1000 * 60 * 60);
    
    if (hoursSinceUpdate > 2) {
      return <Badge className="bg-orange-100 text-orange-800 border-orange-200">Lokasi Lama</Badge>;
    }
    
    return <Badge className="bg-green-100 text-green-800 border-green-200">Lokasi Aktif</Badge>;
  };

const getStatusBadge = (assignment: TripAssignment) => {
  const status = assignment.status;

  switch (status) {
    case "assigned":
      return (
        <Badge className="bg-blue-100 text-blue-800 border-blue-200">
          <Route className="w-3 h-3 mr-1" />
          Ditugaskan
        </Badge>
      );

    case "in_transit":
      return (
        <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">
          <Navigation className="w-3 h-3 mr-1" />
          Dalam Perjalanan
        </Badge>
      );

    case "arrived_at_pos":
case "delivered_to_pos":
  if (!assignment.scanned_at) {
    return (
      <Badge className="bg-purple-100 text-purple-800 border-purple-200">
        <Package className="w-3 h-3 mr-1" />
        Menunggu Scan POS
      </Badge>
    );
  }

  return (
    <Badge className="bg-green-100 text-green-800 border-green-200">
      <CheckCircle className="w-3 h-3 mr-1" />
      Barcode valid & barang diterima
    </Badge>
  );

    case "completed":
      return (
        <Badge className="bg-gray-100 text-gray-800 border-gray-200">
          <CheckCircle className="w-3 h-3 mr-1" />
          Selesai
        </Badge>
      );

    default:
      return <Badge variant="secondary">{status}</Badge>;
  }
};

  // Format harga
  const formatPrice = (price?: number) => {
    if (!price) return "Rp 0";
    return `Rp ${price.toLocaleString('id-ID')}`;
  };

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
              <div className="flex items-center gap-4">
                <div className="relative">
                  <Avatar
                    src={(user as any)?.avatar_url || (user as any)?.photo_url}
                    alt={posName}
                    size="xl"
                    className="border-2 border-white/20"
                    fallback={posName}
                  />
                  <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                    <Store className="w-3 h-3 text-white" />
                  </div>
                </div>
                <div>
                  <h1 className="text-3xl md:text-4xl font-black text-foreground">Dashboard Mitra Pos</h1>
                  <p className="text-muted-foreground text-lg">Selamat datang kembali, <span className="font-bold text-foreground">{posName}</span>!</p>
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
                  onClick={loadPosData} 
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
            {/* Left Column - Stats and Escrow */}
            <div className="lg:col-span-1 space-y-6">
              {/* Stats Card */}
              <div className="bg-white/10 backdrop-blur-lg rounded-3xl shadow-xl p-6 border border-white/20">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="font-bold text-xl text-foreground flex items-center gap-2">
                    <DollarSign className="w-5 h-5 text-primary" />
                    Statistik Komisi
                  </h3>
                </div>
                
                <div className="space-y-4">
                  <div className="bg-white/10 backdrop-blur-sm p-4 rounded-2xl border border-white/20">
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Total Komisi</span>
                      <span className="font-black text-2xl text-primary">{commissionStats.total}</span>
                    </div>
                  </div>
                  <div className="bg-green-50/50 backdrop-blur-sm p-4 rounded-2xl border border-green-200/50">
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Bulan Ini</span>
                      <span className="font-bold text-xl text-green-600">{commissionStats.thisMonth}</span>
                    </div>
                  </div>
                  <div className="bg-blue-50/50 backdrop-blur-sm p-4 rounded-2xl border border-blue-200/50">
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Transaksi</span>
                      <span className="font-bold text-xl text-blue-600">{commissionStats.transactions}</span>
                    </div>
                  </div>
                  <div className="bg-orange-50/50 backdrop-blur-sm p-4 rounded-2xl border border-orange-200/50">
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Menunggu Cair</span>
                      <span className="font-bold text-xl text-orange-600">{commissionStats.pendingRelease}</span>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Info Pos Card */}
              {posInfo && (
                <div className="bg-white/10 backdrop-blur-lg rounded-3xl shadow-xl p-6 border border-white/20">
                  <h3 className="font-bold text-xl text-foreground mb-4 flex items-center gap-2">
                    <Store className="w-5 h-5 text-primary" />
                    Informasi Pos
                  </h3>
                  
                  <div className="space-y-3">
                    <div>
                      <p className="text-xs text-muted-foreground">Nama Usaha</p>
                      <p className="font-medium">{posInfo.business_name}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Alamat</p>
                      <p className="font-medium text-sm">{posInfo.address}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Kota</p>
                      <p className="font-medium">{posInfo.city}</p>
                    </div>
                    {posInfo.phone && (
                      <div>
                        <p className="text-xs text-muted-foreground">Telepon</p>
                        <p className="font-medium">{posInfo.phone}</p>
                      </div>
                    )}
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
                  <div className="flex items-start justify-between">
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
                    <div className="mb-4">
                      <input
  ref={inputRef}
  type="text"
  value={barcode}
  onChange={(e) => setBarcode(e.target.value)}
  placeholder="Scan barcode..."
  className="border p-2 w-full"
  autoFocus
  onKeyDown={(e) => {
    if (e.key === "Enter") {
      const value = barcode.trim();

      console.log("🔥 SCANNED:", value);

      if (!value) return;

      handleScanAndSync(value);

      setBarcode(""); 
inputRef.current?.focus();
    }
  }}
/>
                    </div>
                    {assignments.map((assignment) => (
                      <div key={assignment.id} className="bg-white/10 backdrop-blur-sm p-5 rounded-2xl border border-white/20 hover:bg-white/20 transition-all">
                        <div className="flex justify-between items-start">
  
                          {/* LEFT SIDE */}
                          <div className="flex-1">

                            {/* ORDER HEADER */}
                            <div className="flex justify-between items-start mb-1">
                              <div>
                                <span className="font-semibold text-lg">
                                  {assignment.orders?.order_number
                                    ? assignment.orders.order_number
                                    : `ORD-${assignment.order_id?.slice(0,6).toUpperCase()}`}
                                </span>

                                {assignment.order_id && (
                                  <div className="text-xs text-muted-foreground">
                                    #{assignment.order_id.slice(0,6).toUpperCase()}
                                  </div>
                                )}
                              </div>

                              {getStatusBadge(assignment)}
                            </div>

                            {/* CREATED DATE */}
                            <p className="text-xs text-muted-foreground">
                              Dibuat:{" "}
                              {new Date(
                                assignment.orders?.created_at || assignment.created_at
                              ).toLocaleDateString("id-ID", {
                                day: "2-digit",
                                month: "short",
                                year: "numeric"
                              })}
                            </p>
                            {assignment.estimated_arrival_time &&
                              ["in_progress", "picked_up", "in_transit"].includes(assignment.status) && (
                                <div className="mt-2 p-2 bg-blue-50/40 rounded-xl border border-blue-200/50">
                                  <p className="text-xs text-blue-800 font-medium">
                                    ETA Kedatangan:
                                  </p>
                                  <p className="text-sm text-blue-900">
                                    {new Date(assignment.estimated_arrival_time).toLocaleString(
                                      "id-ID",
                                      {
                                        timeZone: "Asia/Jakarta",
                                        weekday: "long",
                                        day: "2-digit",
                                        month: "long",
                                        year: "numeric",
                                        hour: "2-digit",
                                        minute: "2-digit",
                                      }
                                    )} WIB
                                  </p>
                                </div>
                            )}

                              {assignment.orders && (
                                <p className="text-sm text-muted-foreground mb-2">
                                  Barang: <span className="font-medium">{assignment.orders.item_name}</span>
                                </p>
                              )}

                              {assignment.orders?.item_image_url && (
                                <img
                                  src={assignment.orders.item_image_url}
                                  alt="Foto Barang Customer"
                                  className="w-20 h-20 object-cover rounded border mt-2 cursor-pointer hover:scale-110 transition"
                                  onClick={() => window.open(assignment.orders!.item_image_url!, "_blank")}
                                />
                              )}

                              {assignment.orders?.item_photo && (
                                <img
                                  src={assignment.orders.item_photo}
                                  alt="Foto Kirim Barang Customer"
                                  className="w-20 h-20 object-cover rounded border mt-2 cursor-pointer hover:scale-110 transition"
                                  onClick={() => window.open(assignment.orders!.item_image_url!, "_blank")}
                                />
                              )}

                            <div className="grid grid-cols-2 gap-2 mb-2">
                            <div className="text-xs text-muted-foreground flex items-center gap-1">
                              {assignment.travelers && (
                                <>
                                  <Avatar
                                    src={
                                      assignment.travelers?.profiles?.photo_url ||
                                      assignment.travelers?.profiles?.avatar_url
                                    }
                                    alt={assignment.travelers?.profiles?.name || "Traveler"}
                                    size="sm"
                                    fallback={assignment.travelers?.profiles?.name || "T"}
                                  />
                                  <span className="font-medium ml-1">
                                    {assignment.travelers?.profiles?.name || "Traveler"}
                                  </span>
                                </>
                              )}
                            </div>

                            <div className="text-xs text-muted-foreground flex items-center gap-1">
                              <Store className="w-3 h-3" />
                              <span className="font-medium">
                                {assignment.pos_partners?.business_name || 'Mitra Pos'}
                              </span>
                            </div>
                          </div>
                            
                            {/* Tampilkan informasi pelacakan jika sedang dalam perjalanan */}
                            {assignment.status === 'in_progress' && assignment.current_location && (
                              <div className="mt-3 p-3 bg-blue-50/50 backdrop-blur-sm rounded-xl border border-blue-200/50">
                                <div className="flex items-center justify-between mb-2">
                                  <div className="flex items-start justify-between">
                                    <Navigation className="w-4 h-4 text-blue-600" />
                                    <span className="text-sm font-medium text-blue-800">Lokasi Traveler</span>
                                  </div>
                                  {getLocationStatus(assignment)}
                                </div>
                                
                                <div className="space-y-1">
                                  <p className="text-xs text-blue-700">
                                    Terakhir update: {assignment.last_location_update ? 
                                      new Date(assignment.last_location_update).toLocaleString('id-ID') : 
                                      'Tidak tersedia'
                                    }
                                  </p>
                                  {assignment.estimated_arrival_time && (
                                    <p className="text-xs text-blue-700">
                                      Estimasi tiba: {new Date(assignment.estimated_arrival_time).toLocaleString('id-ID')}
                                    </p>
                                  )}
                                  <Button 
                                    variant="outline" 
                                    size="sm" 
                                    className="mt-2 bg-white/70 border-blue-200 text-blue-700 hover:bg-blue-100"
                                    onClick={() => viewLocationDetails(assignment)}
                                  >
                                    <Map className="w-3 h-3 mr-1" />
                                    Lihat Peta
                                  </Button>
                                </div>
                              </div>
                            )}
                            
                            
                          </div>
                          <div className="text-right">
                            <p className="text-lg font-bold text-primary mb-2">
                              {formatPrice(assignment.pos_fee ?? 0)}
                            </p>
                            <div className="space-y-2">

                              {assignment.status === "arrived_at_pos" && 
 assignment.scanned_at && 
 assignment.customer_scanned_at && (
  <div className="mt-2 flex flex-col gap-2">

{assignment.scanned_at && !assignment.customer_scanned_at && (
  <p className="text-xs text-yellow-600">
    ⏳ Menunggu scan barcode customer
  </p>
)}

{assignment.customer_scanned_at && (
  <p className="text-xs text-green-600">
    ✅ Customer sudah scan barcode
  </p>
)}

    {/* INPUT FILE */}
    <input
      type="file"
      className="hidden"
      onChange={(e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setProofFiles(prev => ({
          ...prev,
          [assignment.id]: file
        }));

        e.target.value = "";
      }}
      id={`upload-${assignment.id}`}
    />

    {/* PILIH FILE */}
    <Button
      variant="outline"
      size="sm"
      onClick={() => {
        const el = document.getElementById(`upload-${assignment.id}`) as HTMLInputElement;
        el?.click();
      }}
    >
      Upload Foto
    </Button>

    {/* INFO FILE TERPILIH */}
    {proofFiles[assignment.id] && (
      <p className="text-xs text-green-600">
        File dipilih: {proofFiles[assignment.id].name}
      </p>
    )}

    {/* TOMBOL KIRIM */}
    {proofFiles[assignment.id] && (
      <Button
        variant="default"
        size="sm"
        onClick={() => {
          confirmCustomerPickup(assignment, proofFiles[assignment.id]);

          // hapus setelah upload
          setProofFiles(prev => {
            const copy = { ...prev };
            delete copy[assignment.id];
            return copy;
          });
        }}
      >
        Kirim Bukti
      </Button>
    )}
  </div>
)}
                      
                              <Button 
                                variant="outline" 
                                size="sm"
                                className="bg-white/20 backdrop-blur-md border border-white/20 hover:bg-white/30"
                                onClick={() => navigate(`/pos/assignment-detail/${assignment.id}`)}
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
                    <p className="text-muted-foreground mb-6">Belum ada penugasan perjalanan untuk lokasi Anda saat ini.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>


      {/* Modal untuk Detail Lokasi */}
      {showLocationModal && selectedAssignment && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Detail Lokasi Traveler</h3>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setShowLocationModal(false)}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
            
            <div className="space-y-4">
              <div>
                <h4 className="font-medium mb-2">Informasi Penugasan</h4>
                <p>ID: {selectedAssignment.id}</p>
                <p>Barang: {selectedAssignment.orders?.item_name}</p>
                <p>Status: {getStatusBadge(selectedAssignment)}</p>
              </div>
              
              <div>
                <h4 className="font-medium mb-2">Informasi Traveler</h4>
                <p>Nama: {selectedAssignment.travelers?.profiles?.name || 'Tidak diketahui'}</p>
              </div>
              
              {selectedAssignment.current_location ? (
                <div>
                  <h4 className="font-medium mb-2">Lokasi Saat Ini</h4>
                  <p>Latitude: {selectedAssignment.current_location.latitude}</p>
                  <p>Longitude: {selectedAssignment.current_location.longitude}</p>
                  <p>Alamat: {selectedAssignment.current_location.address || 'Tidak tersedia'}</p>
                  <p>Terakhir Update: {selectedAssignment.last_location_update ? 
                    new Date(selectedAssignment.last_location_update).toLocaleString('id-ID') : 
                    'Tidak tersedia'
                  }</p>
                  
                  {/* Peta dengan lokasi traveler dan pos */}
                  <div className="mt-4 h-64 bg-gray-100 rounded-lg flex items-center justify-center">
                    <div className="text-center">
                      <Map className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                      <p className="text-gray-500">Peta akan ditampilkan di sini</p>
                      <p className="text-sm text-gray-400 mt-1">Menampilkan lokasi traveler dan pos</p>
                    </div>
                  </div>
                  
                  {selectedAssignment.estimated_arrival_time && (
                    <div className="mt-2 p-2 bg-blue-50 rounded-lg">
                      <p className="text-sm font-medium text-blue-800">
                        Estimasi Tiba: {new Date(selectedAssignment.estimated_arrival_time).toLocaleString('id-ID')}
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div>
                  <h4 className="font-medium mb-2">Lokasi Saat Ini</h4>
                  <p className="text-gray-500">Lokasi traveler tidak tersedia</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      <input
        type="file"
        accept="image/*"
        ref={fileInputRef}
        style={{ display: "none" }}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (!file || !selectedAssignment) return;

          confirmCustomerPickup(selectedAssignment, file);

          e.target.value = "";
        }}
      />
    </div>
  );
};

export default PosDashboardPage;