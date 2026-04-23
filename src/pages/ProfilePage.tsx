// src/pages/ProfilePage.tsx
import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { 
  User, 
  Package, 
  MapPin, 
  Calendar, 
  Clock, 
  CheckCircle, 
  XCircle, 
  ArrowRight, 
  Settings, 
  CreditCard, 
  Shield, 
  Bell, 
  Globe,
  Filter,
  Download,
  Eye,
  AlertCircle,
  RefreshCw
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useAuth } from '@/contexts/AuthContext';

// --- Tipe Data untuk Aktivitas ---
type ActivityStatus = 'completed' | 'in-progress' | 'pending' | 'cancelled';

interface BaseActivity {
  id: string;
  date: string;
  type: string;
  status: ActivityStatus;
  from: string;
  to: string;
  weight: string;
  description: string;
}

interface CustomerActivity extends BaseActivity {
  partner: string;
  cost: number;
}

interface PartnerActivity extends BaseActivity {
  customer: string;
  earnings: number;
}

type Activity = CustomerActivity | PartnerActivity;


// --- Simulasi API Call ---
// Fungsi ini meniru pengambilan data dari server dengan delay dan kemungkinan error.
const fetchActivitiesFromAPI = (role: string | undefined): Promise<Activity[]> => {
  console.log(`Fetching activities for role: ${role}`);
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      // Simulasi error 10% of the time
      if (Math.random() < 0.1) {
        reject(new Error("Gagal terhubung ke server. Silakan coba lagi."));
        return;
      }

      const mockData: Record<string, Activity[]> = {
        customer: [
          { id: "TRX001", date: "2024-01-15", type: "Pengiriman Paket", status: "completed", partner: "Ahmad Traveler", from: "Jakarta", to: "Surabaya", weight: "2.5 kg", cost: 150000, description: "Elektronik - Smartphone" },
          { id: "TRX002", date: "2024-01-20", type: "Pengiriman Paket", status: "in-progress", partner: "Siti Pos", from: "Bandung", to: "Medan", weight: "5 kg", cost: 250000, description: "Pakaian & Dokumen" },
          { id: "TRX003", date: "2024-01-25", type: "Pengiriman Paket", status: "pending", partner: "Budi Traveler", from: "Yogyakarta", to: "Bali", weight: "1 kg", cost: 75000, description: "Oleh-oleh" },
          { id: "TRX004", date: "2024-01-26", type: "Pengiriman Paket", status: "cancelled", partner: "Dewi Traveler", from: "Jakarta", to: "Bandung", weight: "3 kg", cost: 90000, description: "Buku" },
        ],
        traveler: [
          { id: "TRV001", date: "2024-01-15", type: "Menerima Pengiriman", status: "completed", customer: "Rina Customer", from: "Jakarta", to: "Surabaya", weight: "2.5 kg", earnings: 120000, description: "Elektronik - Smartphone" },
          { id: "TRV002", date: "2024-01-18", type: "Menerima Pengiriman", status: "in-progress", customer: "Doni Customer", from: "Jakarta", to: "Singapore", weight: "3 kg", earnings: 150000, description: "Fashion" },
          { id: "TRV003", date: "2024-01-22", type: "Menerima Pengiriman", status: "completed", customer: "Bella Customer", from: "Surabaya", to: "Jakarta", weight: "4 kg", earnings: 180000, description: "Makanan Ringan" },
        ],
        pos: [
          { id: "POS001", date: "2024-01-20", type: "Menerima Pengiriman", status: "in-progress", customer: "Eko Customer", from: "Bandung", to: "Medan", weight: "5 kg", earnings: 200000, description: "Pakaian & Dokumen" },
          { id: "POS002", date: "2024-01-22", type: "Menerima Pengiriman", status: "completed", customer: "Lisa Customer", from: "Surabaya", to: "Makassar", weight: "8 kg", earnings: 240000, description: "Makanan Kering" },
        ],
      };

      resolve(mockData[role as keyof typeof mockData] || []);
    }, 1500); // Simulasi delay 1.5 detik
  });
};


const ProfilePage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");
  const [filterStatus, setFilterStatus] = useState<ActivityStatus | "all">("all");

  // State untuk data aktivitas
  const [activities, setActivities] = useState<Activity[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Fungsi untuk mengambil data aktivitas
  const fetchUserActivities = async () => {
    if (!user?.role) return;
    
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchActivitiesFromAPI(user.role);
      setActivities(data);
    } catch (err: any) {
      setError(err.message || "Terjadi kesalahan yang tidak diketahui.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  // Effect untuk fetch data saat komponen dimuat pertama kali
  useEffect(() => {
    fetchUserActivities();
  }, [user?.role]);

  // Effect untuk polling data (simulasi update real-time)
  useEffect(() => {
    // Set up interval untuk fetch data setiap 10 detik
    const intervalId = setInterval(() => {
      console.log("Polling for new activities...");
      fetchUserActivities();
    }, 10000); // 10 detik

    // Cleanup function untuk membersihkan interval saat komponen unmount
    return () => clearInterval(intervalId);
  }, [user?.role]); // Dependency array memastikan interval dibuat ulang jika role berubah

  // Menghitung statistik dengan useMemo agar tidak dihitung ulang setiap render
  const stats = useMemo(() => {
    const total = activities.length;
    const completed = activities.filter(a => a.status === 'completed').length;
    const inProgress = activities.filter(a => a.status === 'in-progress').length;
    const pending = activities.filter(a => a.status === 'pending').length;
    const cancelled = activities.filter(a => a.status === 'cancelled').length;
    
    const totalEarnings = activities.reduce((sum, activity) => {
      if ('earnings' in activity) {
        return sum + (activity.earnings || 0);
      }
      if ('cost' in activity) {
        return sum + (activity.cost || 0);
      }
      return sum;
    }, 0);

    return { total, completed, inProgress, pending, cancelled, totalEarnings };
  }, [activities]);

  // Memfilter aktivitas berdasarkan status yang dipilih
  const filteredActivities = useMemo(() => {
    if (filterStatus === "all") {
      return activities;
    }
    return activities.filter(activity => activity.status === filterStatus);
  }, [activities, filterStatus]);

  const getStatusBadge = (status: ActivityStatus) => {
    const statusConfig = {
      completed: { label: "Selesai", variant: "default" as const, icon: CheckCircle },
      "in-progress": { label: "Dalam Proses", variant: "secondary" as const, icon: Clock },
      pending: { label: "Menunggu", variant: "outline" as const, icon: Calendar },
      cancelled: { label: "Dibatalkan", variant: "destructive" as const, icon: XCircle }
    };
    
    const config = statusConfig[status];
    if (!config) return null; // Handle unknown status
    
    const Icon = config.icon;
    
    return (
      <Badge variant={config.variant} className="flex items-center gap-1">
        <Icon className="w-3 h-3" />
        {config.label}
      </Badge>
    );
  };

  return (
    <div className="min-h-screen bg-background pt-20 pb-12">
      <div className="container-custom">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Header Profile */}
          <div className="bg-gradient-to-r from-primary/10 to-primary/5 rounded-2xl p-8 mb-8">
            <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
              <div className="w-24 h-24 rounded-full bg-primary flex items-center justify-center">
                <User className="w-12 h-12 text-primary-foreground" />
              </div>
              <div className="flex-1">
                <h1 className="text-3xl font-bold text-foreground mb-2">
                  {user?.name || 'User Name'}
                </h1>
                <p className="text-muted-foreground mb-4">
                  {user?.email || 'user@example.com'} • {user?.role === 'customer' ? 'Customer' : user?.role === 'traveler' ? 'Mitra Traveler' : 'Mitra Pos'}
                </p>
                <div className="flex flex-wrap gap-4">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm">Jakarta, Indonesia</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm">Bergabung sejak Jan 2024</span>
                  </div>
                </div>
              </div>
              <Button 
                variant="outline" 
                className="gap-2"
                onClick={() => navigate(`/${user?.role}/settings`)}
              >
                <Settings className="w-4 h-4" />
                Pengaturan Akun
              </Button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Transaksi</p>
                    <p className="text-2xl font-bold text-foreground">{stats.total}</p>
                  </div>
                  <Package className="w-8 h-8 text-primary/20" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Dalam Proses</p>
                    <p className="text-2xl font-bold text-blue-600">{stats.inProgress}</p>
                  </div>
                  <Clock className="w-8 h-8 text-blue-600/20" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Selesai</p>
                    <p className="text-2xl font-bold text-green-600">{stats.completed}</p>
                  </div>
                  <CheckCircle className="w-8 h-8 text-green-600/20" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">
                      {user?.role === 'customer' ? 'Total Pengeluaran' : 'Total Pendapatan'}
                    </p>
                    <p className="text-2xl font-bold text-foreground">
                      Rp {stats.totalEarnings.toLocaleString('id-ID')}
                    </p>
                  </div>
                  <CreditCard className="w-8 h-8 text-primary/20" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Tabs Content */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="overview">Ringkasan</TabsTrigger>
              <TabsTrigger value="activities">Riwayat Aktivitas</TabsTrigger>
              <TabsTrigger value="settings">Pengaturan</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Globe className="w-5 h-5" />
                      Aktivitas Terkini
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {activities.length > 0 ? (
                      activities.slice(0, 3).map((activity) => (
                        <div key={activity.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                          <div className="flex-1">
                            <p className="font-medium">{activity.type}</p>
                            <p className="text-sm text-muted-foreground">
                              {activity.from} → {activity.to}
                            </p>
                          </div>
                          {getStatusBadge(activity.status)}
                        </div>
                      ))
                    ) : (
                      <p className="text-muted-foreground text-center py-4">Belum ada aktivitas.</p>
                    )}
                    <Button 
                      variant="ghost" 
                      className="w-full"
                      onClick={() => setActiveTab("activities")}
                    >
                      Lihat Semua <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Shield className="w-5 h-5" />
                      Keamanan Akun
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">Verifikasi Email</p>
                        <p className="text-sm text-muted-foreground">Email telah terverifikasi</p>
                      </div>
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    </div>
                    <Separator />
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">Verifikasi Nomor HP</p>
                        <p className="text-sm text-muted-foreground">Belum diverifikasi</p>
                      </div>
                      <Button variant="outline" size="sm">Verifikasi</Button>
                    </div>
                    <Separator />
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">Two-Factor Authentication</p>
                        <p className="text-sm text-muted-foreground">Tidak aktif</p>
                      </div>
                      <Button variant="outline" size="sm">Aktifkan</Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="activities" className="space-y-6">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Riwayat Aktivitas</CardTitle>
                    <Button variant="outline" size="sm" className="gap-2" onClick={fetchUserActivities} disabled={isLoading}>
                      <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
                      Refresh
                    </Button>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      variant={filterStatus === "all" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setFilterStatus("all")}
                      disabled={isLoading}
                    >
                      Semua ({stats.total})
                    </Button>
                    <Button 
                      variant={filterStatus === "completed" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setFilterStatus("completed")}
                      disabled={isLoading}
                    >
                      Selesai ({stats.completed})
                    </Button>
                    <Button 
                      variant={filterStatus === "in-progress" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setFilterStatus("in-progress")}
                      disabled={isLoading}
                    >
                      Proses ({stats.inProgress})
                    </Button>
                    <Button 
                      variant={filterStatus === "pending" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setFilterStatus("pending")}
                      disabled={isLoading}
                    >
                      Menunggu ({stats.pending})
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {/* Logika Render Berdasarkan State */}
                  {isLoading && (
                    <div className="flex items-center justify-center py-12">
                      <RefreshCw className="w-8 h-8 animate-spin text-primary" />
                      <span className="ml-2 text-muted-foreground">Memuat data...</span>
                    </div>
                  )}

                  {error && (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                      <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
                      <p className="text-red-600 font-semibold mb-2">Terjadi Kesalahan</p>
                      <p className="text-muted-foreground mb-4">{error}</p>
                      <Button onClick={fetchUserActivities} variant="outline" className="gap-2">
                        <RefreshCw className="w-4 h-4" />
                        Coba Lagi
                      </Button>
                    </div>
                  )}

                  {!isLoading && !error && activities.length === 0 && (
                    <div className="text-center py-12">
                      <Package className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                      <h3 className="text-xl font-semibold text-foreground mb-2">Belum Ada Aktivitas</h3>
                      <p className="text-muted-foreground">Sepertinya Anda belum melakukan transaksi apapun. Mulai sekarang!</p>
                      <Button className="mt-4" onClick={() => navigate('/send-package')}>
                        Kirim Paket
                      </Button>
                    </div>
                  )}

                  {!isLoading && !error && filteredActivities.length > 0 && (
                    <div className="space-y-4">
                      {filteredActivities.map((activity) => (
                        <motion.div
                          key={activity.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          className="border rounded-lg p-4 hover:shadow-md transition-shadow"
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                <h3 className="font-semibold">{activity.type}</h3>
                                {getStatusBadge(activity.status)}
                                <span className="text-sm text-muted-foreground">#{activity.id}</span>
                              </div>
                              <p className="text-sm text-muted-foreground mb-3">
                                {activity.description}
                              </p>
                              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                <div>
                                  <p className="text-muted-foreground">Dari</p>
                                  <p className="font-medium">{activity.from}</p>
                                </div>
                                <div>
                                  <p className="text-muted-foreground">Ke</p>
                                  <p className="font-medium">{activity.to}</p>
                                </div>
                                <div>
                                  <p className="text-muted-foreground">Berat</p>
                                  <p className="font-medium">{activity.weight}</p>
                                </div>
                                <div>
                                  <p className="text-muted-foreground">
                                    {user?.role === 'customer' ? 'Biaya' : 'Pendapatan'}
                                  </p>
                                  <p className="font-medium">
                                    Rp {('cost' in activity ? activity.cost : activity.earnings || 0).toLocaleString('id-ID')}
                                  </p>
                                </div>
                              </div>
                              {('partner' in activity) && (
                                <div className="mt-3 pt-3 border-t">
                                  <p className="text-sm text-muted-foreground">
                                    Mitra: <span className="font-medium">{activity.partner}</span>
                                  </p>
                                </div>
                              )}
                              {('customer' in activity) && (
                                <div className="mt-3 pt-3 border-t">
                                  <p className="text-sm text-muted-foreground">
                                    Customer: <span className="font-medium">{activity.customer}</span>
                                  </p>
                                </div>
                              )}
                            </div>
                            <Button variant="ghost" size="sm" className="ml-4">
                              <Eye className="w-4 h-4" />
                            </Button>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="settings" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Informasi Pribadi</CardTitle>
                    <CardDescription>
                      Perbarui informasi profil Anda
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <label className="text-sm font-medium">Nama Lengkap</label>
                      <p className="text-muted-foreground">{user?.name || 'User Name'}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium">Email</label>
                      <p className="text-muted-foreground">{user?.email || 'user@example.com'}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium">Nomor Telepon</label>
                      <p className="text-muted-foreground">+62 812-3456-7890</p>
                    </div>
                    <Button className="w-full mt-4">Edit Profil</Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Preferensi Notifikasi</CardTitle>
                    <CardDescription>
                      Kelola notifikasi yang Anda terima
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Bell className="w-4 h-4" />
                        <div>
                          <p className="font-medium">Email Notifikasi</p>
                          <p className="text-sm text-muted-foreground">Terima update via email</p>
                        </div>
                      </div>
                      <Button variant="outline" size="sm">Aktif</Button>
                    </div>
                    <Separator />
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Bell className="w-4 h-4" />
                        <div>
                          <p className="font-medium">SMS Notifikasi</p>
                          <p className="text-sm text-muted-foreground">Terima update via SMS</p>
                        </div>
                      </div>
                      <Button variant="outline" size="sm">Nonaktif</Button>
                    </div>
                    <Separator />
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Bell className="w-4 h-4" />
                        <div>
                          <p className="font-medium">Push Notifikasi</p>
                          <p className="text-sm text-muted-foreground">Terima update di browser</p>
                        </div>
                      </div>
                      <Button variant="outline" size="sm">Aktif</Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </motion.div>
      </div>
    </div>
  );
};

export default ProfilePage;