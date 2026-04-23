import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/lib/supabaseClient";
import { Button } from "@/components/ui/button";

const AdminUserDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const route = user?.travelers?.[0]?.traveler_routes?.[0];
  const pos = user?.pos_partners?.[0];

  const loadUser = async () => {
  setLoading(true);

  // 1. ambil profile + traveler
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select(`
      *,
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
      )
    `)
    .eq("id", id)
    .single();

  if (profileError) {
    console.error(profileError);
    alert("Gagal load profile");
    setLoading(false);
    return;
  }

  // 2. ambil pos manual
  const { data: posData } = await supabase
    .from("pos_partners")
    .select(`
      business_name,
      address,
      city,
      operating_hours,
      contact_phone,
      latitude,
      longitude
    `)
    .eq("user_id", id)
    .maybeSingle();

  // 3. gabung manual
  const finalData = {
    ...profile,
    pos_partners: posData ? [posData] : []
  };

  console.log("FINAL USER:", finalData);

  setUser(finalData);
  setLoading(false);
};

  useEffect(() => {
    loadUser();
  }, []);

  const handleApprove = async () => {
  setProcessing(true);

  const { data, error } = await supabase
  .from("profiles")
  .update({ is_verified: true })
  .eq("id", id)
  .select(); // 🔥 WAJIB biar balik data

console.log("UPDATE RESULT:", data, error);

  if (error) {
    console.error(error);
    alert("Gagal verifikasi");
    setProcessing(false);
    return;
  }

  setUser((prev: any) => ({
    ...prev,
    is_verified: true
  }));

  alert("User berhasil diverifikasi");

  // 🔥 DELAY BIAR DB KE-REFRESH DULU
  setTimeout(() => {
    navigate("/admin/dashboard");
  }, 500);

  setProcessing(false);
};

  const handleReject = async () => {
    setProcessing(true);

    const { error } = await supabase
      .from("profiles")
      .update({ is_verified: false })
      .eq("id", id);

    if (!error) {
      alert("User ditolak");
      navigate("/admin/dashboard");
    }

    setProcessing(false);
  };

  if (loading) return <p className="p-6">Loading...</p>;
  if (!user) return <p className="p-6">User tidak ditemukan</p>;

  return (
    <div className="p-6 space-y-6 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold">Review Data User</h1>

      {/* FOTO */}
      {user.photo_url && (
        <img
          src={user.photo_url}
          className="w-32 h-32 rounded-full object-cover border"
        />
      )}

      {/* DATA UMUM */}
      <div className="border p-4 rounded space-y-2">
        <p><b>Nama:</b> {user.name}</p>
        <p><b>Email:</b> {user.email}</p>
        <p><b>No HP:</b> {user.phone}</p>
        <p><b>Role:</b> {user.role}</p>
        <p><b>Kota:</b> {user.city}</p>
        <p><b>Alamat:</b> {user.address}</p>
        <p><b>Tanggal Lahir:</b> {user.date_of_birth}</p>
        <p><b>Bio:</b> {user.bio || "-"}</p>
      </div>

      {/* 🔥 ROLE SPECIFIC */}
      {user.role === "traveler" && (
        <div className="border p-4 rounded space-y-2">
  <h2 className="font-bold text-lg">Data Traveler</h2>

  <p><b>Dari:</b> {route?.from_city || "-"}</p>
  <p><b>Ke:</b> {route?.to_city || "-"}</p>
  <p><b>Tanggal Berangkat:</b> {route?.travel_date || "-"}</p>
  <p><b>Kapasitas:</b> {route?.capacity_kg || 0} kg</p>
  <p><b>Harga:</b> Rp {route?.price || 0}</p>
  <p><b>Kendaraan:</b> {route?.vehicle_type || "-"}</p>
</div>
      )}

      {user.role === "pos" && (
  <div className="border p-4 rounded space-y-2 bg-orange-50">
    <h2 className="font-bold">Data Mitra Pos</h2>

    <p><b>Nama Usaha:</b> {pos?.business_name || "-"}</p>
    <p><b>Alamat Pos:</b> {pos?.address || "-"}</p>
    <p><b>Kota:</b> {pos?.city || "-"}</p>
    <p><b>Jam Operasional:</b> {pos?.operating_hours || "-"}</p>
    <p><b>Kontak:</b> {pos?.contact_phone || "-"}</p>

    <p><b>Latitude:</b> {pos?.latitude || "-"}</p>
    <p><b>Longitude:</b> {pos?.longitude || "-"}</p>
  </div>
)}

      {user.role === "customer" && (
        <div className="border p-4 rounded space-y-2 bg-green-50">
          <h2 className="font-bold">Data Customer</h2>
          <p><b>Alamat:</b> {user.address}</p>
          <p><b>Kota:</b> {user.city}</p>
        </div>
      )}

      {/* STATUS */}
      <div>
        <b>Status:</b>{" "}
        {user.is_verified ? "✅ Terverifikasi" : "⏳ Menunggu"}
      </div>

      {/* ACTION */}
      {!user.is_verified && (
        <div className="flex gap-4">
          <Button
            onClick={handleApprove}
            disabled={processing}
            className="bg-green-600"
          >
            {processing ? "Memproses..." : "Terima"}
          </Button>

          <Button
            onClick={handleReject}
            disabled={processing}
            variant="destructive"
          >
            Tolak
          </Button>
        </div>
      )}
    </div>
  );
};

export default AdminUserDetailPage; 