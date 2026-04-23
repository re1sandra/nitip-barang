import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/lib/supabaseClient";
import { CheckCircle, Clock, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

const WaitingVerificationPage = () => {
  const navigate = useNavigate();
  const [isChecking, setIsChecking] = useState(false);

  const checkVerification = async () => {
    setIsChecking(true);

    try {
      const { data: userData } = await supabase.auth.getUser();
      const user = userData?.user;

      if (!user) return;

      const { data: profile } = await supabase
        .from("profiles")
        .select("is_verified, role")
        .eq("id", user.id)
        .single();

      // ✅ kalau sudah diverifikasi → langsung masuk dashboard
      if (profile?.is_verified) {
        navigate(`/${profile.role}/dashboard`);
      }
    } catch (err) {
      console.error("Check verification error:", err);
    } finally {
      setIsChecking(false);
    }
  };

  // 🔥 Auto check tiap 5 detik
  useEffect(() => {
    const interval = setInterval(() => {
      checkVerification();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-100 to-white p-4">
      <div className="bg-white rounded-3xl shadow-xl p-8 max-w-md w-full text-center">
        
        <div className="w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Clock className="w-10 h-10 text-yellow-600" />
        </div>

        <h2 className="text-2xl font-bold mb-2">
          Menunggu Verifikasi
        </h2>

        <p className="text-gray-600 mb-6">
          Akun Anda sedang diverifikasi oleh admin.
          <br />
          Silakan tunggu beberapa saat.
        </p>

        <Button
          onClick={checkVerification}
          disabled={isChecking}
          className="w-full mb-3"
        >
          {isChecking ? (
            <>
              <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
              Mengecek...
            </>
          ) : (
            "Cek Status"
          )}
        </Button>

        <p className="text-xs text-gray-400">
          Halaman akan otomatis refresh
        </p>
      </div>
    </div>
  );
};

export default WaitingVerificationPage;