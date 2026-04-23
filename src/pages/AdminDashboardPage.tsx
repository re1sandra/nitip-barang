// src/pages/AdminDashboardPage.tsx
import React, { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { 
  Users, 
  Package, 
  DollarSign, 
  TrendingUp, 
  LogOut, 
  RefreshCw,
  Shield,
  Route
} from "lucide-react";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { supabase } from '@/lib/supabaseClient';
import { RealtimeChannel } from '@supabase/supabase-js';
import { RealtimeService } from "@/services/realtimeService";
import { NotificationService } from "@/services/notificationService";
import { useMemo } from "react";

// Tipe data untuk dashboard
interface DashboardStats {
  totalUsers: number;
  totalOrders: number;
  totalRevenue: number;
  activeTravelers: number;
  pendingOrders: number;
  completedOrders: number;
  disputesCount: number;
  totalPartners: number;
  totalAssignments: number;
}

// Tipe data yang DISEDERHANAKAN untuk stabilitas maksimal
interface Order {
  id: string;
  order_number?: string;
  barcode_code?: string;
  customer_barcode?: string;
  customer_id: string;
  traveler_id?: string;
  pos_partner_id?: string;
  item_name: string;
  status: string;
  total_amount: number;
  customer_proof_photo?: string;
  item_image_url?: string;
  item_photo?: string;
  created_at: string;
}

interface User {
  id: string;
  email?: string;
  name?: string;
  role: 'customer' | 'traveler' | 'pos';
  phone?: string;
  address?: string;
  city?: string;
  bio?: string;
  date_of_birth?: string;
  photo_url?: string;
  avatar_url?: string;
  rating?: number;
  trips?: number;
  is_active?: boolean;
  is_verified?: boolean;
  created_at: string;
  updated_at?: string;
  status: 'active' | 'inactive';
}

interface Payment {
  id: string;
  order_id: string;
  amount: number;
  status: string;
  payment_method: string;
  created_at: string;
  released_at?: string;
}

// Tambahkan tipe untuk TripAssignment
interface TripAssignment {
  id: string;
  order_id: string;
  traveler_id: string;
  route_id: string;
  pos_id: string;
  status: string;
  commission: number;
  pos_fee: number;
  created_at: string;
  updated_at: string;
  // Data dari relasi
  orders?: {
    id: string;
    item_name: string;
    status: string;
    total_amount: number;
    customer_id: string;
  };
  traveler_routes?: {
    id: string;
    from_city: string;
    to_city: string;
    travel_date: string;
  };
  travelers?: {
    id: string;
    name: string;
    email: string;
    photo_url?: string;
    avatar_url?: string;
  };
  pos_partners?: {
    id: string;
    user_id: string;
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

const AdminDashboardPage = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 0, totalOrders: 0, totalRevenue: 0, activeTravelers: 0,
    pendingOrders: 0, completedOrders: 0, disputesCount: 0, totalPartners: 0, totalAssignments: 0
  });
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [disputes, setDisputes] = useState<any[]>([]);
  const [assignments, setAssignments] = useState<TripAssignment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [subscription, setSubscription] = useState<RealtimeChannel | null>(null);
  const refreshTimeoutRef = useRef<number | null>(null);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [loadingAssignments, setLoadingAssignments] = useState(false);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [loadingPayments, setLoadingPayments] = useState(false);const [loadingDisputes, setLoadingDisputes] = useState(false);
  const [qrisPreview, setQrisPreview] = useState<string | null>(null);
  const [releasing, setReleasing] = useState<string | null>(null);
const [bankAccounts, setBankAccounts] = useState({
  BRI: "",
  BCA: "",
  Mandiri: "",
  BNI: ""
});

const [ewalletAccounts, setEwalletAccounts] = useState({
  OVO: "",
  GoPay: "",
  DANA: "",
  ShopeePay: ""
});
  interface TravelerLocation {
  assignment_id: string;
  latitude: number;
  longitude: number;
  created_at: string;
}

const orderMap = useMemo(() => {
      const map: Record<string, Order> = {};

      orders.forEach(order => {
        map[order.id] = order;
      });

      return map;
    }, [orders]);

const verifyUser = async (userId: string) => {
  try {
    const { error } = await supabase
      .from("profiles")
      .update({ is_verified: true })
      .eq("id", userId);

    if (error) throw error;

    NotificationService.success(
      "Berhasil",
      "User berhasil diverifikasi"
    );

    loadUsers();

  } catch (error) {
    console.error(error);
    NotificationService.error("Gagal verifikasi user");
  }
};

const uploadQRIS = async (file: File) => {
  const fileName = `qris-${Date.now()}.png`;

  const { error } = await supabase.storage
    .from("payment-assets")
    .upload(fileName, file, { upsert: true });

  if (error) {
    console.error("Upload error:", error);
    return null;
  }

  const { data } = supabase.storage
    .from("payment-assets")
    .getPublicUrl(fileName);

  const publicUrl = data.publicUrl;

  localStorage.setItem("qris_url", publicUrl);

  return publicUrl;
};

const handleQRUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {

  if (!e.target.files?.[0]) return;

  const file = e.target.files[0];

  const publicUrl = await uploadQRIS(file);

  if (!publicUrl) return;

  await supabase
    .from("payment_settings")
    .upsert({
      method: "QRIS",
      qr_url: publicUrl
    });

  setQrisPreview(publicUrl);

};

useEffect(() => {
  loadUsers();
  const saved = localStorage.getItem("qris_url");
  if (saved) {
    setQrisPreview(saved);
  }
}, []);

const savePaymentSettings = async () => {

  try {

    const updates = [
      { method: "BRI", account_number: bankAccounts.BRI },
      { method: "BCA", account_number: bankAccounts.BCA },
      { method: "Mandiri", account_number: bankAccounts.Mandiri },
      { method: "BNI", account_number: bankAccounts.BNI },

      { method: "OVO", account_number: ewalletAccounts.OVO },
      { method: "GoPay", account_number: ewalletAccounts.GoPay },
      { method: "DANA", account_number: ewalletAccounts.DANA },
      { method: "ShopeePay", account_number: ewalletAccounts.ShopeePay }
    ];

    for (const item of updates) {
      await supabase
        .from("payment_settings")
        .upsert(item, { onConflict: "method" });
    }

    alert("Pengaturan pembayaran berhasil disimpan");

  } catch (error) {
    console.error(error);
    alert("Gagal menyimpan pengaturan");
  }

};

const [liveLocations, setLiveLocations] = useState<Record<string, TravelerLocation[]>>({});

  const loadDashboardData = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      await Promise.allSettled([
      loadStats(),
      loadRecentOrders(),
      loadUsers(),
      loadPayments(),
      loadAssignments()
    ]);
    } catch (error) {
      console.error("Error loading dashboard data:", error);
      setError("Failed to load dashboard data");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadStats = useCallback(async () => {
    try {
      const { count: totalUsers } = await supabase
        .from('profiles')
        .select('id', { count: 'estimated', head: true })
        .neq('role', 'admin');
      
      const { count: totalOrders } = await supabase
        .from('orders')
        .select('id', { count: 'estimated', head: true });
      
    const { data: earningsData, error } = await supabase
  .from('platform_earnings')
  .select('amount');

if (error) throw error;

const totalRevenue =
  earningsData?.reduce((sum, row) => sum + Number(row.amount), 0) || 0;

      const { count: activeTravelers } = await supabase
        .from('profiles')
        .select('id', { count: 'estimated', head: true })
        .eq('role', 'traveler')
        .eq('is_active', true);
      
      const { count: pendingOrders } = await supabase
        .from('orders')
        .select('id', { count: 'estimated', head: true })
        .in('status', [
        'pending',
        'confirmed',
        'picked_up',
        'in_transit',
        'delivered_to_pos'
      ])
      
      const { count: completedOrders } = await supabase
        .from('orders')
        .select('id', { count: 'estimated', head: true })
        .eq('status', 'completed');
      
      const { count: totalPartners } = await supabase
        .from('profiles')
        .select('id', { count: 'estimated', head: true })
        .in('role', ['traveler', 'pos']);
      
      const { count: totalAssignments } = await supabase
        .from('trip_assignments')
        .select('id', { count: 'estimated', head: true });
      
      setStats({
        totalUsers: totalUsers || 0,
        totalOrders: totalOrders || 0,
        totalRevenue: totalRevenue,
        activeTravelers: activeTravelers || 0,
        pendingOrders: pendingOrders || 0,
        completedOrders: completedOrders || 0,
        disputesCount: 0,
        totalPartners: totalPartners || 0,
        totalAssignments: totalAssignments || 0
      });
    } catch (error) {
      console.error("Error loading stats:", error);
    }
  }, []);

 const loadRecentOrders = useCallback(async () => {
  try {
    setLoadingOrders(true);
    const { data, error } = await supabase
      .from('orders')
      .select(`
        id, 
        order_number,
        barcode_code,
        customer_barcode,
        customer_id, 
        traveler_id, 
        pos_partner_id, 
        item_name,
        status, 
        total_amount, 
        customer_proof_photo,
        item_image_url,
        item_photo,
        created_at
      `)
      .order('created_at', { ascending: false })

      console.log("ORDERS RESULT:", data);
    console.log("ORDERS ERROR:", error);
    
    if (error) throw error;

    setOrders(data || []);
  } catch (err) {
    console.error('Error loading orders:', err);
    setError('Failed to load orders');
  } finally {
    setLoadingOrders(false);
  }
}, []);

const loadInitialLocations = async () => {
  const { data, error } = await supabase
    .from("traveler_locations")
    .select("assignment_id, latitude, longitude, created_at")
    .order("created_at", { ascending: false })
    .limit(200);

  if (error) {
    console.error(error);
    return;
  }

  if (data) {
    const locationMap: Record<string, TravelerLocation[]> = {};

    data.forEach((loc: TravelerLocation) => {
      if (!locationMap[loc.assignment_id]) {
        locationMap[loc.assignment_id] = [];
      }
      locationMap[loc.assignment_id].push(loc);
    });

    setLiveLocations(locationMap);
  }
};

const getLiveLocation = (assignmentId: string) => {
  const points = liveLocations[assignmentId];
  if (!points || points.length === 0) return null;

  return points[points.length - 1]; // titik terakhir
};

const getRoutePoints = (assignmentId: string) => {
  return liveLocations[assignmentId] || [];
};

 const loadUsers = useCallback(async () => {
  try {
    setLoadingUsers(true);
    setError(null);
      const { data, error } = await supabase
  .from('profiles')
  .select(`
  id,
  email,
  name,
  role,
  phone,
  address,
  city,
  bio,
  date_of_birth,
  photo_url,
  avatar_url,
  rating,
  trips,
  is_active,
  is_verified,
  created_at,
  updated_at,

  travelers (
    id,
    traveler_routes (
      from_city,
      to_city,
      travel_date,
      capacity_kg,
      price,
      vehicle_type
    )
  ),

  pos_partners (
    id,
    business_name,
    address,
    city,
    contact_phone
  )
`)
  .in('role', ['customer', 'traveler', 'pos'])
  .order('created_at', { ascending: false });

    if (error) throw error;

    const getUserStatus = (isActive?: boolean): 'active' | 'inactive' => {
  return isActive ? 'active' : 'inactive';
};
    const formattedUsers: User[] = (data || []).map(user => ({
  ...user,
  status: getUserStatus(user.is_active)
}));

    setUsers(formattedUsers);

  } catch (err) {
    console.error(err);
    setError("Failed to load users");
  } finally {
    setLoadingUsers(false);
  }
}, []);

// ✅ TARUH DI SINI (di atas return, di dalam component)
const handleBanUser = async (userId: string, orderId: string) => {
  try {
    if (!confirm("Yakin mau BAN user dan hapus pesanan ini?")) return;

    const { error: userError } = await supabase
      .from("profiles")
      .update({ is_active: false })
      .eq("id", userId);

    if (userError) throw userError;

    const { error: orderError } = await supabase
      .from("orders")
      .delete()
      .eq("id", orderId);

    if (orderError) throw orderError;

    NotificationService.success("User berhasil diban & pesanan dihapus");

    loadUsers();
    loadRecentOrders();

  } catch (err) {
    console.error(err);
    NotificationService.error("Gagal ban user");
  }
};

  // VERSI PALING STABIL: TANPA JOIN SAMA SEKALI
  const loadPayments = useCallback(async () => {
  try {
    setLoadingPayments(true);
    setError(null);

    const { data, error } = await supabase
      .from('payments')
      .select(`
        id,
        order_id,
        amount,
        status,
        payment_method,
        created_at,
        released_at
      `)
      .order('created_at', { ascending: false });

    console.log("PAYMENTS DATA:", data);
    console.log("PAYMENTS ERROR:", error);

    if (error) throw error;

    setPayments(data || []);

  } catch (err) {
    console.error(err);
    setError("Gagal memuat pembayaran");
  } finally {
    setLoadingPayments(false);
  }
}, []);

  // Tambahkan fungsi untuk memuat penugasan - IMPROVED VERSION
  const loadAssignments = useCallback(async () => {
  try {
    setLoadingAssignments(true);
    setError(null);

    const { data, error } = await supabase
      .from('trip_assignments')
      .select(`
        id,
        order_id,
        traveler_id,
        route_id,
        pos_id,
        status,
        commission,
        pos_fee,
        created_at,
        updated_at,
        estimated_arrival_time,
        orders (
          id,
          item_name,
          status,
          total_amount,
          customer_id
        ),
        traveler_routes (
          id,
          from_city,
          to_city,
          travel_date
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
      .order('created_at', { ascending: false })
      .limit(10);

    if (error) throw error;

    // 🔥 TRANSFORM ARRAY RELATIONS → OBJECT
    const formatted: TripAssignment[] = (data || []).map((item: any) => ({
      ...item,
      orders: item.orders?.[0] ?? undefined,
      traveler_routes: item.traveler_routes?.[0] ?? undefined,
      pos_partners: item.pos_partners?.[0] ?? undefined
    }));

    setAssignments(formatted);

  } catch (err: any) {
    console.error("ASSIGNMENT ERROR:", err);
    setError("Gagal memuat penugasan");
  } finally {
    setLoadingAssignments(false);
  }
}, []);

  const safeRefresh = useCallback(() => {
  if (refreshTimeoutRef.current) {
    clearTimeout(refreshTimeoutRef.current);
  }

  refreshTimeoutRef.current = window.setTimeout(() => {
    loadStats();            // tetap pakai isLoading global untuk stats
    loadRecentOrders();     // pakai loadingOrders
    loadUsers();
    loadPayments();
    loadAssignments();      // pakai loadingAssignments
  }, 500);
}, [loadStats, loadRecentOrders, loadUsers, loadPayments, loadAssignments]);

useEffect(() => {
  if (activeTab === "users") loadUsers();
  if (activeTab === "payments") {
  console.log("LOAD PAYMENTS TRIGGERED");
  loadPayments();
}
  if (activeTab === "assignments") loadAssignments();
  if (activeTab === "orders") loadRecentOrders();
}, [activeTab]);

useEffect(() => {
  const walletSub = RealtimeService.subscribe(
    'admin-wallet',
    'wallet_transactions',
    undefined,
    () => {
      loadStats();
    }
  );

  return () => {
    RealtimeService.unsubscribe('admin-wallet');
  };
}, [loadStats]);

  useEffect(() => {
  loadStats();
  loadRecentOrders();
  loadAssignments(); 
  
    // Only set up subscriptions if the component is mounted
    let isMounted = true;

    
    const adminDashboardSubscription = RealtimeService.subscribe(
      'admin-dashboard',
      'orders',
      undefined,
      (payload) => {
        if (!isMounted) return;
        
        console.log('Order update received:', payload);
        
        // Tampilkan notifikasi berdasarkan perubahan status
        if (payload.eventType === 'INSERT') {
          NotificationService.info(
            'Pesanan baru dibuat',
            `Pesanan ${payload.new.id}: ${payload.new.item_name}`
          );
        } else if (payload.eventType === 'UPDATE') {
          const oldStatus = payload.old?.status;
          const newStatus = payload.new?.status;
          
          if (oldStatus !== newStatus) {
            NotificationService.info(
              `Status pesanan ${payload.new.id} diperbarui`,
              `Status berubah dari ${oldStatus} ke ${newStatus}`
            );
          }
        }
      if (activeTab === "orders") {
          loadRecentOrders();
        }
        safeRefresh();
      }
    );
    
    
    const adminPaymentsSubscription = RealtimeService.subscribe(
      'admin-payments',
      'payments',
      undefined,
      (payload) => {
        if (!isMounted) return;
        
        console.log('Payment update received:', payload);
        
        // Tampilkan notifikasi berdasarkan perubahan status
        if (payload.eventType === 'INSERT') {
          NotificationService.info(
            'Pembayaran baru dibuat',
            `Pembayaran ${payload.new.id} untuk pesanan ${payload.new.order_id}`
          );
        } else if (payload.eventType === 'UPDATE') {
          const oldStatus = payload.old?.status;
          const newStatus = payload.new?.status;
          
          if (oldStatus !== newStatus) {
            NotificationService.info(
              `Status pembayaran ${payload.new.id} diperbarui`,
              `Status berubah dari ${oldStatus} ke ${newStatus}`
            );
          }
        }
        safeRefresh();
      }
    );

    const adminUsersSubscription = RealtimeService.subscribe(
      'admin-users',
      'profiles',
      undefined,
      (payload) => {
        if (!isMounted) return;
        
        console.log('User update received:', payload);
        
        // Tampilkan notifikasi berdasarkan perubahan
        if (payload.eventType === 'INSERT') {
          NotificationService.info(
            'Pengguna baru bergabung',
            `${payload.new.name || 'Pengguna baru'} (${payload.new.role})`
          );
        } else if (payload.eventType === 'UPDATE') {
          NotificationService.info(
            `Data pengguna ${payload.new.id} diperbarui`,
            `Perubahan pada ${payload.new.role}`
          );
        }
        safeRefresh();
      }
    );
    
    const adminAssignmentsSubscription = RealtimeService.subscribe(
      'admin-assignments',
      'trip_assignments',
      undefined,
      (payload) => {
        if (!isMounted) return;
        
        console.log('Assignment update received:', payload);
        
        // Tampilkan notifikasi berdasarkan perubahan status
        if (payload.eventType === 'INSERT') {
          NotificationService.info(
            'Penugasan baru dibuat',
            `Penugasan ${payload.new.id} untuk traveler ${payload.new.traveler_id}`
          );
        } else if (payload.eventType === 'UPDATE') {
          const oldStatus = payload.old?.status;
          const newStatus = payload.new?.status;
          
          if (oldStatus !== newStatus) {
            NotificationService.info(
              `Status penugasan ${payload.new.id} diperbarui`,
              `Status berubah dari ${oldStatus} ke ${newStatus}`
            );
          }
        }
      safeRefresh();
      }
    );
    
    
    return () => {
      isMounted = false;
      RealtimeService.unsubscribe('admin-dashboard');
      RealtimeService.unsubscribe('admin-payments');
      RealtimeService.unsubscribe('admin-users');
      RealtimeService.unsubscribe('admin-assignments');
    };
  }, []);

  useEffect(() => {

  const channel = supabase
    .channel("payments-realtime")
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "payments"
      },
      (payload) => {

        console.log("PAYMENT REALTIME:", payload);

        if (payload.eventType === "INSERT") {
          NotificationService.info(
            "Pembayaran baru masuk",
            `Order ${payload.new.order_id}`
          );
        }

        if (payload.eventType === "UPDATE") {
          NotificationService.info(
            "Status pembayaran berubah",
            `${payload.old?.status} → ${payload.new?.status}`
          );
        }
        loadPayments();
        loadStats();
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };

}, [loadPayments, loadStats]);

  useEffect(() => {
  const channel = supabase
    .channel("admin-tracking")
    .on(
      "postgres_changes",
      {
        event: "INSERT",
        schema: "public",
        table: "traveler_locations"
      },
      (payload: any) => {
        const newLocation = payload.new as {
          assignment_id: string;
          latitude: number;
          longitude: number;
          created_at: string;
        };

        if (!newLocation?.assignment_id) return;


        setLiveLocations(prev => {
        const id = newLocation.assignment_id;

        const updatedPoints = [
          ...(prev[id] || []),
          newLocation
        ].slice(-50);

        return {
          ...prev,
          [id]: updatedPoints
        };
      });
      }
    )
    .subscribe(); // ✅ subscribe di sini

  return () => {
    supabase.removeChannel(channel);
  };
}, []);

useEffect(() => {
  loadInitialLocations();
}, []);

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/admin/login");
    } catch (error) {
      console.error("Error logging out:", error);
    }
  };

 const releaseEscrow = async (paymentId: string) => {
  try {
    if (releasing === paymentId) return; // ⛔ cegah spam

    setReleasing(paymentId);

    const { error } = await supabase.rpc(
      "release_escrow_by_payment",
      { p_payment_id: paymentId }
    );

    if (error) throw error;

    NotificationService.success(
      "Escrow berhasil dilepaskan",
      "Dana sudah masuk"
    );

    loadPayments();
    loadStats();

  } catch (err) {
    console.error(err);
    NotificationService.error("Gagal melepas escrow");
  } finally {
    setReleasing(null);
  }
};

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatPrice = (price?: number | null) => {
  const safePrice = Number(price ?? 0);
  return `Rp ${safePrice.toLocaleString("id-ID")}`;
};

const formatOrderCode = (order?: { id: string; order_number?: string }) => {
  if (!order) return "-";

  if (order.order_number) {
    return order.order_number.startsWith("ORD-")
      ? order.order_number
      : `ORD-${order.order_number}`;
  }

  return `ORD-${order.id.slice(0, 6).toUpperCase()}`;
};

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">Menunggu</Badge>;
      case "pending_payment":
        return <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">Menunggu Pembayaran </Badge>;
      case "confirmed":
        return <Badge className="bg-blue-100 text-blue-800 border-blue-200">Dikonfirmasi</Badge>;
      case "picked_up":
        return <Badge className="bg-orange-100 text-orange-800 border-orange-200">Diambil</Badge>;
      case "in_transit":
        return <Badge className="bg-purple-100 text-purple-800 border-purple-200">Dalam Perjalanan</Badge>;
      case "at_pos":
        return <Badge className="bg-green-100 text-green-800 border-green-200">Di Pos</Badge>;
        case "delivered_to_pos":
  return <Badge className="bg-blue-100 text-blue-800">Sampai Mitra Pos</Badge>;

case "arrived_at_pos":
  return <Badge className="bg-green-100 text-green-800">Barang di Pos</Badge>;

case "picked_up_by_customer":
  return <Badge className="bg-purple-100 text-purple-800">Diambil Customer</Badge>;
      case "completed":
        return <Badge className="bg-gray-100 text-gray-800 border-gray-200">Selesai</Badge>;
      case "cancelled":
        return <Badge className="bg-red-100 text-red-800 border-red-200">Dibatalkan</Badge>;
      case "active":
        return <Badge className="bg-green-100 text-green-800 border-green-200">Aktif</Badge>;
      case "inactive":
        return <Badge className="bg-gray-100 text-gray-800 border-gray-200">Tidak Aktif</Badge>;
      case "suspended":
        return <Badge className="bg-red-100 text-red-800 border-red-200">Disuspend</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  // Fungsi untuk mendapatkan label role yang benar
  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'customer':
        return 'Customer';
      case 'traveler':
        return 'Traveler';
      case 'pos':
        return 'Mitra Pos';
      case 'admin':
        return 'Admin';
      default:
        return role || 'Tidak Diketahui';
    }
  };

  // Fungsi untuk mendapatkan status badge untuk penugasan
  const getAssignmentStatusBadge = (status: string) => {
    switch (status) {
      case "assigned":
        return <Badge>Ditugaskan</Badge>;

      case "picked_up":
        return <Badge>Diambil</Badge>;

      case "in_transit":
        return <Badge>Dalam Perjalanan</Badge>;

      case "delivered_to_pos":
        return <Badge>Tiba di Pos</Badge>;

      case "arrived_at_pos":
        return <Badge className="bg-green-100 text-green-800">
          Sudah Sampai Pos
        </Badge>;

      case "completed":
        return <Badge>Selesai</Badge>;

      default:
        return <Badge>{status}</Badge>;
    }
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
              {/* User Welcome Section */}
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center">
                  <Shield className="w-8 h-8 text-primary" />
                </div>
                <div>
                  <h1 className="text-3xl md:text-4xl font-black text-foreground">Dashboard Admin</h1>
                  <p className="text-muted-foreground text-lg">Kelola platform Nitip Barang</p>
                </div>
              </div>
              
              {/* Action Buttons */}
              <div className="flex flex-wrap gap-3">
                <Button variant="outline" onClick={() => navigate("/")} className="bg-white/20 backdrop-blur-md border border-white/20 shadow-lg hover:bg-white/30">
                  Kembali ke Website
                </Button>
                <Button variant="outline" onClick={handleLogout} className="bg-white/20 backdrop-blur-md border border-white/20 shadow-lg hover:bg-white/30">
                  <LogOut className="w-4 h-4 mr-2" />
                  Keluar
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="container-custom section-padding py-8">
          {error && (
            <Alert variant="destructive" className="mb-6 bg-red-50/80 backdrop-blur-sm border-red-200/50">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card className="bg-white/10 backdrop-blur-lg rounded-3xl shadow-xl border border-white/20">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-foreground">Total Pengguna</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">{stats.totalUsers}</div>
                <p className="text-xs text-muted-foreground">
                  Total semua pengguna terdaftar
                </p>
              </CardContent>
            </Card>
            
            <Card className="bg-white/10 backdrop-blur-lg rounded-3xl shadow-xl border border-white/20">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-foreground">Total Pesanan</CardTitle>
                <Package className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">{stats.totalOrders}</div>
                <p className="text-xs text-muted-foreground">
                  {stats.pendingOrders} menunggu, {stats.completedOrders} selesai
                </p>
              </CardContent>
            </Card>
            
            <Card className="bg-white/10 backdrop-blur-lg rounded-3xl shadow-xl border border-white/20">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-foreground">Total Pendapatan</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">{formatPrice(stats.totalRevenue)}</div>
                <p className="text-xs text-muted-foreground">
                 Total pendapatan platform
                </p>
              </CardContent>
            </Card>
            
            <Card className="bg-white/10 backdrop-blur-lg rounded-3xl shadow-xl border border-white/20">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-foreground">Mitra Aktif</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">{stats.activeTravelers}</div>
                <p className="text-xs text-muted-foreground">
                  {stats.totalPartners} total mitra terdaftar
                </p>
              </CardContent>
            </Card>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
            <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 lg:grid-cols-7 bg-white/10 backdrop-blur-md border border-white/20">
              <TabsTrigger value="overview">Ringkasan</TabsTrigger>
              <TabsTrigger value="orders">Pesanan</TabsTrigger>
              <TabsTrigger value="assignments">Penugasan</TabsTrigger>
              <TabsTrigger value="users">Pengguna</TabsTrigger>
              <TabsTrigger value="payments">Pembayaran</TabsTrigger>
              <TabsTrigger value="settings">Pengaturan</TabsTrigger>
            </TabsList>
            
            <TabsContent value="overview" className="space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="bg-white/10 backdrop-blur-lg rounded-3xl shadow-xl border border-white/20">
                  <CardHeader>
                    <CardTitle className="text-foreground">Pesanan Terbaru</CardTitle>
                    <CardDescription className="text-muted-foreground">
                      10 pesanan terakhir yang dibuat
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {loadingOrders ? (
                        <div className="flex justify-center py-4">
                          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                        </div>
                      ) : orders.length > 0 ? (
                      <div className="space-y-4">
                        {orders.map((order) => (
                          <div key={order.id} className="flex items-center justify-between">
                            <div className="flex-1">
                              <p className="font-medium text-foreground">{order.item_name}</p>
                              <p className="text-sm text-muted-foreground">
                                Customer ID: {order.customer_id?.substring(0, 8)}...
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {formatDate(order.created_at)}
                              </p>
                            </div>
                            <div className="text-right">
                              {getStatusBadge(order.status)}
                              <p className="text-sm font-medium mt-1 text-foreground">
                                {formatPrice(order.total_amount)}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-center py-4 text-muted-foreground">Belum ada pesanan</p>
                    )}
                  </CardContent>
                </Card>
                
                <Card className="bg-white/10 backdrop-blur-lg rounded-3xl shadow-xl border border-white/20">
                  <CardHeader>
                    <CardTitle className="text-foreground">Penugasan Terbaru</CardTitle>
                    <CardDescription className="text-muted-foreground">
                      10 penugasan terakhir yang dibuat
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {loadingAssignments ? (
                        <div className="flex justify-center py-4">
                          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                        </div>
                      ) : assignments.length > 0 ? (
                      <div className="space-y-4">
                        {assignments.slice(0, 10).map((assignment) => (
                          <div key={assignment.id} className="flex items-center justify-between">
                            <div className="flex-1">
                              <p className="font-medium text-foreground">{assignment.id.substring(0, 8)}...</p>
                              <p className="text-sm text-muted-foreground">
                                {assignment.travelers?.name || 'Traveler'} → {assignment.pos_partners?.business_name || 'Mitra Pos'}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {formatDate(assignment.created_at)}
                              </p>
                            </div>
                            <div className="text-right">
                              {getAssignmentStatusBadge(assignment.status)}
                              <p className="text-sm font-medium mt-1 text-foreground">
                                {formatPrice(assignment.commission)}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-center py-4 text-muted-foreground">Belum ada penugasan</p>
                    )}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
            
            <TabsContent value="orders" className="space-y-4">
              <Card className="bg-white/10 backdrop-blur-lg rounded-3xl shadow-xl border border-white/20">
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle className="text-foreground">Semua Pesanan</CardTitle>
                    <CardDescription className="text-muted-foreground">
                      Kelola semua pesanan di platform
                    </CardDescription>
                  </div>
                  <Button variant="outline" size="sm" onClick={loadRecentOrders} className="bg-white/20 backdrop-blur-md border border-white/20 hover:bg-white/30">
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Refresh
                  </Button>
                </CardHeader>
                <CardContent>
                  {loadingOrders ? (
                    <div className="flex justify-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                    </div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="text-foreground">ID</TableHead>
                          <TableHead className="text-foreground">Item</TableHead>
                          <TableHead className="text-foreground">ID Pelanggan</TableHead>
                          <TableHead className="text-foreground">ID Traveler</TableHead>
                          <TableHead className="text-foreground">ID Pos</TableHead>
                          <TableHead className="text-foreground">Status</TableHead>
                          <TableHead className="text-foreground">Total</TableHead>
                          <TableHead className="text-foreground">Tanggal</TableHead>
                          <TableHead className="text-foreground">Foto Barang</TableHead>
                          <TableHead className="text-foreground">Aksi</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                {orders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-medium text-foreground">
                      {formatOrderCode(order)}
                    </TableCell>

                    <TableCell className="text-foreground">
                      {order.item_name}
                    </TableCell>

                    <TableCell className="text-foreground">
                      {order.customer_id?.substring(0, 8)}...
                    </TableCell>

                    <TableCell className="text-foreground">
                      {order.traveler_id?.substring(0, 8)}...
                    </TableCell>

                    <TableCell className="text-foreground">
                      {order.pos_partner_id
                        ? order.pos_partner_id.substring(0, 8) + "..."
                        : "-"}
                    </TableCell>

                    <TableCell>
                      {getStatusBadge(order.status)}
                    </TableCell>

                    <TableCell className="text-foreground">
                      {formatPrice(order.total_amount)}
                    </TableCell>

                    <TableCell className="text-foreground">
                      {formatDate(order.created_at)}
                    </TableCell>

                    <TableCell>
  {order.item_image_url ? (
    <img
      src={order.item_image_url}
      alt="Foto Barang"
      className="w-16 h-16 object-cover rounded border cursor-pointer hover:scale-110 transition"
      onClick={() => window.open(order.item_image_url!, "_blank")}
    />
  ) : (
    <span className="text-xs text-gray-400">
    </span>
  )}

  {order.item_photo ? (
    <img
      src={order.item_photo}
      alt="Foto Kirim Barang"
      className="w-16 h-16 object-cover rounded border cursor-pointer hover:scale-110 transition"
      onClick={() => window.open(order.item_photo!, "_blank")}
    />
  ) : (
    <span className="text-xs text-gray-400">
    </span>
  )}
</TableCell>


                          {/* AKSI */}
                          <TableCell>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => handleBanUser(order.customer_id, order.id)}
                            >
                              🚫 Ban & Hapus
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>  
              </Card>
            </TabsContent>
            
            <TabsContent value="assignments" className="space-y-4">
              <Card className="bg-white/10 backdrop-blur-lg rounded-3xl shadow-xl border border-white/20">
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle className="text-foreground">Semua Penugasan</CardTitle>
                    <CardDescription className="text-muted-foreground">
                      Kelola semua penugasan perjalanan di platform
                    </CardDescription>
                  </div>
                  <Button variant="outline" size="sm" onClick={loadAssignments} className="bg-white/20 backdrop-blur-md border border-white/20 hover:bg-white/30">
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Refresh
                  </Button>
                </CardHeader>
                <CardContent>
                  {loadingAssignments ? ( 
                    <div className="flex justify-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                    </div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="text-foreground">ID</TableHead>
                          <TableHead className="text-foreground">Traveler</TableHead>
                          <TableHead className="text-foreground">Rute</TableHead>
                          <TableHead className="text-foreground">Mitra Pos</TableHead>
                          <TableHead className="text-foreground">Status</TableHead>
                          <TableHead className="text-foreground">Verifikasi</TableHead>
                          <TableHead className="text-foreground">Aksi</TableHead>
                          <TableHead className="text-foreground">Komisi</TableHead>
                          <TableHead className="text-foreground">Tanggal</TableHead>
                          <TableHead className="text-foreground">ETA</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {assignments.map((assignment) => (
                          <TableRow key={assignment.id}>
                            <TableCell className="font-medium text-foreground">{assignment.id.substring(0, 8)}...</TableCell>
                            <TableCell className="text-foreground">{assignment.travelers?.name || '-'}</TableCell>
                            <TableCell className="text-foreground">
                              {assignment.traveler_routes 
                              ? `${assignment.traveler_routes.from_city} → ${assignment.traveler_routes.to_city}` 
                              : '-'}
                            </TableCell>
                            <TableCell className="text-foreground">{assignment.pos_partners?.business_name || '-'}</TableCell>
                            <TableCell>{getAssignmentStatusBadge(assignment.status)}</TableCell>
                            <TableCell className="text-foreground">{formatPrice(assignment.commission)}</TableCell>
                            <TableCell className="text-foreground">{formatDate(assignment.created_at)}</TableCell>
                            <TableCell>
                              {assignment.estimated_arrival_time ? (
                                <div className="text-xs space-y-1">
                                  <p className="text-green-600 font-semibold">
                                    Tiba: {new Date(
                                      assignment.estimated_arrival_time
                                    ).toLocaleString("id-ID", {
                                      weekday: "long",
                                      day: "2-digit",
                                      month: "long",
                                      year: "numeric",
                                      hour: "2-digit",
                                      minute: "2-digit",
                                      timeZone: "Asia/Jakarta"
                                    })} WIB
                                  </p>
                                </div>
                              ) : (
                                <Badge variant="secondary">Estimasi belum tersedia</Badge>
                              )}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="users" className="space-y-4">
              <Card className="bg-white/10 backdrop-blur-lg rounded-3xl shadow-xl border border-white/20">
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle className="text-foreground">Semua Pengguna</CardTitle>
                    <CardDescription className="text-muted-foreground">
                      Kelola semua pengguna di platform
                    </CardDescription>
                  </div>
                  <Button variant="outline" size="sm" onClick={loadUsers} className="bg-white/20 backdrop-blur-md border border-white/20 hover:bg-white/30">
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Refresh
                  </Button>
                </CardHeader>
                <CardContent>
                  {loadingUsers ? (
                    <div className="flex justify-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                    </div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="text-foreground">ID</TableHead>
                          <TableHead className="text-foreground">Nama</TableHead>
                          <TableHead className="text-foreground">Role</TableHead>
                          <TableHead className="text-foreground">Status</TableHead>
                          <TableHead className="text-foreground">Bergabung</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {users.map((user) => (
                          <TableRow key={user.id}>
                            <TableCell className="font-medium text-foreground">{user.id}</TableCell>
                            <TableCell className="text-foreground">{user.name || '-'}</TableCell>
                            <TableCell className="text-foreground">
                              <Badge variant="outline" className={
                                user.role === 'customer' ? 'border-blue-200 text-blue-800 bg-blue-50' :
                                user.role === 'traveler' ? 'border-green-200 text-green-800 bg-green-50' :
                                user.role === 'pos' ? 'border-purple-200 text-purple-800 bg-purple-50' :
                                'border-gray-200 text-gray-800 bg-gray-50'
                              }>
                                {getRoleLabel(user.role)}
                              </Badge>
                            </TableCell>
                            <TableCell>{getStatusBadge(user.status)}</TableCell>
                            <TableCell>
  {user.is_verified ? (
    <Badge className="bg-green-100 text-green-800">
      Terverifikasi
    </Badge>
  ) : (
    <Button
  size="sm"
  variant="outline"
  onClick={() => navigate(`/admin/users/${user.id}`)}
>
  Review & Verifikasi
</Button>
  )}
</TableCell>
                            <TableCell className="text-foreground">{formatDate(user.created_at)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="payments" className="space-y-4">
              <Card className="bg-white/10 backdrop-blur-lg rounded-3xl shadow-xl border border-white/20">
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle className="text-foreground">Semua Pembayaran</CardTitle>
                    <CardDescription className="text-muted-foreground">
                      Kelola semua pembayaran dan escrow
                    </CardDescription>
                  </div>
                  <Button variant="outline" size="sm" onClick={loadPayments} className="bg-white/20 backdrop-blur-md border border-white/20 hover:bg-white/30">
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Refresh
                  </Button>
                </CardHeader>
                <CardContent>
                  {loadingPayments ? (
                    <div className="flex justify-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                    </div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="text-foreground">ID</TableHead>
                          <TableHead className="text-foreground">ID Pesanan</TableHead>
                          <TableHead className="text-foreground">Metode</TableHead>
                          <TableHead className="text-foreground">Status</TableHead>
                          <TableHead className="text-foreground">Jumlah</TableHead>
                          <TableHead className="text-foreground">Tanggal</TableHead>
                          <TableHead className="text-foreground">Bukti Pembayaran</TableHead>
                          <TableHead className="text-foreground">Barcode</TableHead>
                          <TableHead className="text-foreground">Aksi</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {payments.map((payment) => {
  const relatedAssignments = assignments.filter(
    a => a.order_id === payment.order_id
  );

  const isCompleted =
    relatedAssignments.length > 0 &&
    relatedAssignments.every(a => a.status === "completed");

  return (
    <TableRow key={payment.id}>
      {/* ID */}
      <TableCell className="font-medium text-foreground">
        {payment.id}
      </TableCell>

      {/* ORDER ID */}
      <TableCell className="text-foreground">
        {payment.order_id?.substring(0, 8)}...
      </TableCell>

      {/* METODE */}
      <TableCell className="text-foreground">
        {payment.payment_method}
      </TableCell>

      {/* STATUS */}
      <TableCell>
        {payment.status === 'pending' && (
          <Badge className="bg-yellow-100 text-yellow-800">Menunggu</Badge>
        )}
        {payment.status === 'paid' && (
          <Badge className="bg-blue-100 text-blue-800">Sudah Dibayar</Badge>
        )}
        {payment.status === 'released' && (
          <Badge className="bg-green-100 text-green-800">Escrow Dilepas</Badge>
        )}
      </TableCell>

      {/* JUMLAH */}
      <TableCell className="text-foreground">
        {formatPrice(payment.amount)}
      </TableCell>

      {/* TANGGAL */}
      <TableCell className="text-foreground">
        {formatDate(payment.created_at)}
      </TableCell>

      {/* BUKTI */}
 <TableCell>
  {(() => {
    const order = orderMap[payment.order_id];

    if (!order) {
      return (
        <span className="text-xs text-gray-400">
          Order belum load
        </span>
      );
    }

    if (!order.customer_proof_photo) {
      return (
        <span className="text-sm text-muted-foreground">
          Belum ada
        </span>
      );
    }

    return (
      <img
        src={order.customer_proof_photo}
        alt="Bukti"
        className="w-16 h-16 object-cover rounded border cursor-pointer hover:scale-110 transition"
        onClick={() => window.open(order.customer_proof_photo, "_blank")}
      />
    );
  })()}
</TableCell>

      {/* BARCODE */}
      <TableCell>
        {(() => {
          const order = orderMap[payment.order_id];
          if (!order) return "-";

          return (
            <div className="text-xs space-y-1">
              <div>
                <span className="font-semibold">Customer:</span><br />
                {order.customer_barcode || "-"}
              </div>

              <div>
                <span className="font-semibold">Traveler:</span><br />
                {order.barcode_code || "-"}
              </div>
            </div>
          );
        })()}
      </TableCell>

      {/* AKSI */}
      <TableCell>
        {payment.status === 'paid' && isCompleted && (
  <Button
    variant="outline"
    size="sm"
    onClick={() => {
  const assignment = assignments.find(
    a => a.order_id === payment.order_id
  );

  console.log("ESCROW DEBUG:", {
    paymentId: payment.id,
    orderId: payment.order_id,
    travelerId: assignment?.traveler_id,
    assignment
  });

  releaseEscrow(payment.id);
}}
  >
    Lepaskan Escrow
  </Button>
)}
      </TableCell>
    </TableRow>
  );
})}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="activity" className="space-y-4">
  <Card className="bg-white/10 backdrop-blur-lg rounded-3xl shadow-xl border border-white/20">
    <CardHeader className="flex flex-row items-center justify-between">
      <div>
        <CardTitle className="text-foreground">Rekap Aktivitas per Role</CardTitle>
        <CardDescription className="text-muted-foreground">
          Lihat aktivitas customer, traveler, dan mitra pos secara real-time
        </CardDescription>
      </div>
      <Button variant="outline" size="sm" onClick={loadAssignments} className="bg-white/20 backdrop-blur-md border border-white/20 hover:bg-white/30">
        <RefreshCw className="w-4 h-4 mr-2" />
        Refresh
      </Button>
    </CardHeader>
    <CardContent>

      {loadingAssignments ? (
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Role</TableHead>
              <TableHead>Aktivitas</TableHead>
              <TableHead>Order / Assignment ID</TableHead>
              <TableHead>Status Saat Ini</TableHead>
              <TableHead>Escrow</TableHead>
              <TableHead>Tindakan Admin</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>


            {assignments.map((assignment) => {
              // Ambil data traveler, mitra pos, dan order
              const traveler = assignment.travelers;
              const pos = assignment.pos_partners;
              const order = assignment.orders;
              const location = getLiveLocation(assignment.id);
          

              return (
                <React.Fragment key={assignment.id}>
                  {/* Traveler */}
                  <TableRow>
                    <TableCell>Traveler</TableCell>
                    <TableCell>Dalam perjalanan barang</TableCell>
                    <TableCell>{assignment.id.substring(0, 8)}...</TableCell>
                    <TableCell>{getAssignmentStatusBadge(assignment.status)}</TableCell>
                    <TableCell>{formatPrice(assignment.commission)}</TableCell>
                    <TableCell>
                    {(() => {
                      const payment = payments.find(p => p.order_id === assignment.order_id);

                      const canRelease =
                        payment?.status === "paid" &&
                        assignment.status === "completed";

                      if (!canRelease) {
                        return <Badge variant="secondary">Belum bisa dilepas</Badge>;
                      }

                      
                    })()}
                    </TableCell>
                  </TableRow>

                  {/* Mitra Pos */}
                  {pos && (
                    <TableRow>
                      <TableCell>Mitra Pos</TableCell>
                      <TableCell>Barang diterima & siap diambil customer</TableCell>
                      <TableCell>{assignment.id.substring(0, 8)}...</TableCell>
                      <TableCell>{assignment.status === "delivered_to_pos" ? "Ready Pickup" : getAssignmentStatusBadge(assignment.status)}</TableCell>
                      <TableCell>{formatPrice(assignment.pos_fee)}</TableCell>
                      <TableCell>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            const payment = payments.find(
                              p => p.order_id === assignment.order_id
                            );

                            if (payment && assignment.status === "completed") {
                              releaseEscrow(payment.id);
                            } else {
                              NotificationService.error("Payment tidak ditemukan");
                            }
                          }}
                        >
                          Lepas Escrow
                        </Button>
                      </TableCell>
                    </TableRow>
                  )}

                  {/* Customer */}
                  {order && (
                    <TableRow>
                      <TableCell>Customer</TableCell>
                      <TableCell>Memesan barang</TableCell>
                      <TableCell>{formatOrderCode(order)}</TableCell>
                      <TableCell>{getStatusBadge(order.status)}</TableCell>
                      <TableCell>-</TableCell>
                      <TableCell>-</TableCell>
                    </TableRow>
                  )}
                 </React.Fragment>
              );
            })}
          </TableBody>
        </Table>
      )}
    </CardContent>
  </Card>
</TabsContent>

           <TabsContent value="settings">
<Card className="bg-white/10 backdrop-blur-lg rounded-3xl shadow-xl border border-white/20">

<CardHeader>
<CardTitle>Pengaturan Metode Pembayaran</CardTitle>
<CardDescription>
Kelola semua metode pembayaran yang tersedia
</CardDescription>
</CardHeader>

<CardContent className="space-y-8">

{/* QRIS */}
<div>
<h3 className="font-bold mb-3">QRIS</h3>

{qrisPreview && (
<img
src={qrisPreview}
className="w-48 h-48 object-contain border rounded-lg mb-3"
/>
)}

<input
type="file"
accept="image/*"
onChange={handleQRUpload}
/>
</div>


{/* Transfer Bank */}
<div>
<h3 className="font-bold mb-3">Transfer Bank</h3>

{Object.keys(bankAccounts).map((bank) => (
<div key={bank} className="mb-3">
<label className="block text-sm">{bank}</label>

<input
type="text"
className="w-full p-2 rounded border"
placeholder={`Nomor rekening ${bank}`}
value={bankAccounts[bank as keyof typeof bankAccounts]}
onChange={(e) =>
setBankAccounts({
...bankAccounts,
[bank]: e.target.value
})
}
/>
</div>
))}

</div>

{/* E Wallet */}
<div>
<h3 className="font-bold mb-3">E-Wallet</h3>

{Object.keys(ewalletAccounts).map((wallet) => (
<div key={wallet} className="mb-3">
<label className="block text-sm">{wallet}</label>

<input
type="text"
className="w-full p-2 rounded border"
placeholder={`Nomor akun ${wallet}`}
value={ewalletAccounts[wallet as keyof typeof ewalletAccounts]}
onChange={(e) =>
setEwalletAccounts({
...ewalletAccounts,
[wallet]: e.target.value
})
}
/>
</div>
))}
</div>

{/* 🔽 TAMBAHKAN DI SINI */}
<div className="pt-6">
<Button
className="w-full"
onClick={savePaymentSettings}
>
Simpan Pengaturan Pembayaran
</Button>
</div>

</CardContent>

</Card>
</TabsContent>

          </Tabs>
        </div>
      </div>
    </div>
  );
};
export default AdminDashboardPage;