// src/contexts/AuthContext.tsx
import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react';
import { User, Session, AuthError, AuthChangeEvent } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabaseClient';
import { useRef } from 'react';
import { useNavigate } from "react-router-dom";


// Tipe untuk user yang sudah digabung dengan data dari tabel profiles
interface AuthUser extends User {
  role?: string;
  name?: string;
  phone?: string;
  address?: string;
  city?: string;
  is_verified?: boolean;

  // 🔥 TAMBAHAN
  traveler_route?: any;
}

// Tipe untuk akun yang tersimpan di state dan localStorage
interface StoredAccount {
  user: AuthUser;
  session: Session;
  lastActive: Date;
}

interface AuthProviderProps {
  children: ReactNode;
}

interface AuthContextType {
  user: AuthUser | null;
  session: Session | null;
  status: 'loading' | 'authenticated' | 'unauthenticated';
  isLoading: boolean;
  isLoggingIn: boolean;
  error: string | null;
  
  accounts: StoredAccount[];
  activeAccountId: string | null;
  
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (email: string, password: string, name: string, role: string, additionalData?: any) => Promise<{ success: boolean; error?: string; needsEmailConfirmation?: boolean }>;
  logout: (accountId?: string) => Promise<void>;
  switchAccount: (accountId: string) => Promise<void>;
  addAccount: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  removeAccount: (accountId: string) => Promise<void>;
  resetPassword: (email: string) => Promise<{ success: boolean; error?: string }>;
  signIn: (email: string, password: string) => Promise<{ error: AuthError | null }>;
  signOut: () => Promise<void>;
  signUp: (email: string, password: string, metadata: { name: string; role: string }, additionalData?: any) => Promise<{ error: AuthError | null }>;
  updateProfile: (data: any) => Promise<{ success: boolean; error?: string }>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [accounts, setAccounts] = useState<StoredAccount[]>([]);
  const [activeAccountId, setActiveAccountId] = useState<string | null>(null);
  const [status, setStatus] = useState<'loading' | 'authenticated' | 'unauthenticated'>('loading');
  const [isInitialized, setIsInitialized] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [profileFetched, setProfileFetched] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const hasHandledUnverifiedRef = useRef(false);
  const [isFetchingProfile, setIsFetchingProfile] = useState(false);

  const user = activeAccountId 
    ? accounts.find(acc => acc.user.id === activeAccountId)?.user || null
    : null;
    
  const session = activeAccountId 
    ? accounts.find(acc => acc.user.id === activeAccountId)?.session || null
    : null;

  
  // --- FUNGSI UTAMA UNTUK MENYELESAIKAN PROFIL (VERSII YANG DIPERBAIKI) ---
const completeProfile = useCallback(async (userId: string, role: string, additionalData: any) => {
  if (!userId) return false;

  console.log(`🚀 [DEBUG] Memulai proses completeProfile untuk user: ${userId} dengan role: ${role}`);
  try {
    const { error: profileError } = await supabase
      .from("profiles")
      .upsert({
  id: userId,
  name: additionalData.name || additionalData.business_name,
  email: additionalData.email,
  role: role, // ✅ TAMBAHKAN INI
  phone: additionalData.phone,
  address: additionalData.address,
  city: additionalData.city,
  postal_code: additionalData.postal_code,
  bio: additionalData.bio,
  date_of_birth: additionalData.date_of_birth,
  photo_url: additionalData.photo_url,
  is_verified: false,
  updated_at: new Date().toISOString(),
}, { onConflict: "id" });

    if (profileError) {
      console.error("❌ [DEBUG] Gagal menyimpan profil:", profileError);
      throw profileError;
    }
    console.log("✅ [DEBUG] Profil BERHASIL disimpan.");

    if (role === "traveler") {

  console.log("🚚 [DEBUG] Memproses traveler dan rute...");

  let { data: traveler } = await supabase
    .from("travelers")
    .select("id")
    .eq("user_id", userId)
    .maybeSingle();

  if (!traveler) {
    const { data: newTraveler, error } = await supabase
      .from("travelers")
      .insert({ user_id: userId })
      .select("id")
      .single();

    if (error) throw error;

    traveler = newTraveler;
    console.log("✅ Traveler dibuat:", traveler);
  }

  if (!traveler?.id) {
    throw new Error("Traveler ID tidak ditemukan");
  }

  if (!additionalData?.from_city || !additionalData?.to_city) {
  setError("Kota asal / tujuan harus diisi!");
  return false;
} else {

    if (!additionalData?.capacity_kg) {
  setError("Capacity wajib diisi!");
  return false;
}
const capacity = Number(additionalData.capacity_kg);

    console.log("VEHICLE TYPE DARI FORM:", additionalData?.vehicle_type);
console.log("SEMUA DATA TAMBAHAN:", additionalData);

    const vehicleType =
      ["motor","mobil","kereta","pesawat","bus","kapal"]
      .includes(additionalData?.vehicle_type)
        ? additionalData.vehicle_type
        : "motor";

   const routeData = {
  traveler_id: traveler.id,
  from_city: additionalData.from_city,
  to_city: additionalData.to_city,
  from_lat: additionalData.from_lat,
  from_lng: additionalData.from_lng,
  to_lat: additionalData.to_lat,
  to_lng: additionalData.to_lng,
  from_province: additionalData?.from_province || null,
  to_province: additionalData?.to_province || null,
  travel_date: additionalData.travel_date,
  estimated_arrival_date: additionalData?.estimated_arrival_date || null,
  capacity_kg: capacity,
  available_kg: capacity,
  price: Number(additionalData?.price) || 0,
  notes: additionalData?.notes || null,
  status: "active",
  vehicle_type: vehicleType,
};

    console.log("🚀 INSERT ROUTE:", routeData);
    console.log("📦 additionalData:", additionalData);

    const { error: routeError } = await supabase
      .from("traveler_routes")
      .insert([routeData]);

    if (routeError) {
      console.error("❌ ERROR INSERT ROUTE:", routeError);
      throw routeError;
    }

    console.log("✅ ROUTE BERHASIL MASUK");
  }

} else if (role === "pos") {
  console.log("🔧 [DEBUG] Menyimpan data ke tabel pos_partners...");

  const posPartnerData = {
    user_id: userId,
    business_name: additionalData?.business_name,
    address: additionalData?.address, // ✅ FIX
    city: additionalData?.city,
    operating_hours: additionalData?.operating_hours,
    contact_phone: additionalData?.contact_phone,
    contact_person: additionalData?.contact_person,
    latitude: additionalData?.latitude,
    longitude: additionalData?.longitude,
  };

  const { error: posError } = await supabase
  .from("pos_partners")
  .insert({
    user_id: userId,
    business_name: additionalData?.business_name,
    address: additionalData?.address,
    city: additionalData?.city,
    operating_hours: additionalData?.operating_hours,
    contact_phone: additionalData?.contact_phone,
    contact_person: additionalData?.contact_person,
    latitude: additionalData?.latitude,
    longitude: additionalData?.longitude,
  });

if (posError) {
  console.error("❌ POS INSERT ERROR:", posError);
  throw posError;
}

  console.log("✅ Data pos_partners berhasil disimpan");
}

    return true;
  } catch (error: any) {
    console.error("❌ [DEBUG] Terjadi kesalahan fatal di completeProfile:", error);
    return false;
  }
}, []);

  const fetchProfileAndSetUser = useCallback(async (authUser: User, accountId: string) => {
  if (profileFetched.has(accountId)) return;
  setIsFetchingProfile(true);

  try {
    const { data: profile } = await supabase
  .from('profiles')
  .select('*')
  .eq('id', authUser.id)
  .maybeSingle();

let travelerRoute = null;

if (profile?.role === "traveler") {
  const { data: traveler } = await supabase
    .from("travelers")
    .select("id")
    .eq("user_id", authUser.id)
    .maybeSingle();

  if (traveler?.id) {
    const { data: route } = await supabase
      .from("traveler_routes")
      .select("*")
      .eq("traveler_id", traveler.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    travelerRoute = route;
  }
}
    const mergedUser: AuthUser = {
  ...authUser,
  ...profile,
  role: profile?.role || authUser.user_metadata?.role,
  name: authUser.user_metadata?.name || profile?.name || 'User',

  // 🔥 INI YANG KEMARIN HILANG
  traveler_route: travelerRoute,
};

    setAccounts(prev => prev.map(acc =>
      acc.user.id === accountId ? { ...acc, user: mergedUser, lastActive: new Date() } : acc
    ));

    setProfileFetched(prev => new Set(prev).add(accountId));
  } catch (err) {
    console.error(err);
  } finally {
    setIsFetchingProfile(false);
  }
}, [profileFetched]);

  // --- INISIALISASI PERTAMA KALI ---
  useEffect(() => {
    const initializeAuth = async () => {
      const storedAccounts = localStorage.getItem('nitipBarangAccounts');
      const storedActiveId = localStorage.getItem('nitipBarangActiveAccountId');
      
      if (storedAccounts) {
        try {
          const parsedAccounts = JSON.parse(storedAccounts);
          const accountsWithDates = parsedAccounts.map((acc: any) => ({
            ...acc,
            lastActive: new Date(acc.lastActive)
          }));
          setAccounts(accountsWithDates);
          
          if (storedActiveId) {
            setActiveAccountId(storedActiveId);
            const { data: { session } } = await supabase.auth.getSession();
            if (session) {
              setStatus('authenticated');
            } else {
              setActiveAccountId(null);
              localStorage.removeItem('nitipBarangActiveAccountId');
              setStatus('unauthenticated');
            }
          } else {
            setStatus('unauthenticated');
          }
        } catch (error) {
          console.error('Error parsing stored accounts:', error);
          localStorage.removeItem('nitipBarangAccounts');
          localStorage.removeItem('nitipBarangActiveAccountId');
          setStatus('unauthenticated');
        }
      } else {
        setStatus('unauthenticated');
      }
      
      setIsInitialized(true);
    };
    
    initializeAuth();
  }, []);

  // *** LISTENER UTAMA UNTUK PERUBAHAN AUTH STATE ***
  useEffect(() => {
  if (!isInitialized) return;

  const { data: { subscription } } = supabase.auth.onAuthStateChange(
    async (event: AuthChangeEvent, session: Session | null) => {

      console.log("Auth change:", event);

      if (event === 'SIGNED_IN' && session?.user) {
  const userId = session.user.id;

  if (!profileFetched.has(userId)) {
    await fetchProfileAndSetUser(session.user, userId);
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('is_verified, role, name')
    .eq('id', userId)
    .maybeSingle();

  if (!profile?.is_verified) {
      if (hasHandledUnverifiedRef.current) return;
      hasHandledUnverifiedRef.current = true;
      navigate("/waiting-verification", { replace: true });
      return;
}

      setStatus("authenticated");
      setActiveAccountId(userId);

        const newAccount: StoredAccount = {
          user: {
            ...session.user,
            role: session.user.user_metadata?.role,
            name: session.user.user_metadata?.name,
          },
          session,
          lastActive: new Date()
        };

        setAccounts(prev => {
          const exists = prev.find(acc => acc.user.id === userId);
          if (exists) {
            return prev.map(acc =>
              acc.user.id === userId
                ? { ...acc, session }
                : acc
            );
          }
          return [newAccount, ...prev];
        });

        setActiveAccountId(userId);
        setStatus('authenticated');

        setTimeout(async () => {
          let profile = null;
        let retries = 5;

        while (!profile && retries > 0) {
          const { data } = await supabase
            .from('profiles')
            .select('is_verified, role, name')
            .eq('id', userId)
            .maybeSingle();

          profile = data;

          if (!profile) {
            await new Promise(res => setTimeout(res, 300));
            retries--;
          }
        }

          if (profile) {
            setAccounts(prev =>
              prev.map(acc =>
                acc.user.id === userId
                  ? {
                      ...acc,
                      user: {
                        ...acc.user,
                        ...profile,
                        is_verified: profile.is_verified
                      }
                    }
                  : acc
              )
            );
          }
        }, 0);
      }
    }
  );

  // ✅ cleanup HARUS di luar callback
  return () => {
    subscription.unsubscribe();
  };

}, [isInitialized]);
 useEffect(() => {
  if (!isInitialized) return;

  localStorage.setItem('nitipBarangAccounts', JSON.stringify(accounts));

  if (activeAccountId) {
    localStorage.setItem('nitipBarangActiveAccountId', activeAccountId);
  }
}, [accounts, activeAccountId, isInitialized]);
  // *** FUNGSI REGISTER YANG TELAH DIPERBAIKI ***
  const register = async (email: string, password: string, name: string, role: string, additionalData?: any) => {
    setIsLoggingIn(true);
    setError(null);
    try {
      // ... (logika validasi usia Anda tetap sama)
      if (role === 'traveler' && additionalData?.date_of_birth) {
        const birthDate = new Date(additionalData.date_of_birth);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDifference = today.getMonth() - birthDate.getMonth();
        if (monthDifference < 0 || (monthDifference === 0 && today.getDate() < birthDate.getDate())) {
          age--;
        }
        if (age < 17) {
          const errorMessage = 'Usia minimal 17 tahun untuk mendaftar sebagai Mitra Traveler.';
          setError(errorMessage);
          setIsLoggingIn(false);
          return { success: false, error: errorMessage };
        }
      }

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { name, role } // Hanya kirim metadata penting
        }
      });
      
      if (error) {
        setError(error.message);
        setIsLoggingIn(false);
        return { success: false, error: error.message };
      }
      
      // Jika user dibuat tetapi session null (perlu konfirmasi email)
      if (data.user && !data.session) {
        // **SIMPAN data tambahan di localStorage untuk diproses nanti**
        if (additionalData) {
          // Tambahkan name dan role ke additionalData agar lengkap saat diproses
          const dataToStore = { ...additionalData, name, role };
          localStorage.setItem(`pendingProfile_${data.user.id}`, JSON.stringify(dataToStore));
          console.log(`🔧 [DEBUG] Data pendaftaran disimpan di localStorage untuk user ${data.user.id}`);
        }
        setIsLoggingIn(false);
        return { success: true, needsEmailConfirmation: true };
      }
      
    if (data.user) {
      if (additionalData) {
        const success = await completeProfile(data.user.id, role, {
  ...additionalData,
  name,
  role
});

        if (!success) {
          setError('Gagal menyimpan profil tambahan');
          setIsLoggingIn(false);
          return { success: false, error: 'Gagal simpan profil' };
        } else {
          // ✅ hapus pending profile dari localStorage
          localStorage.removeItem(`pendingProfile_${data.user.id}`);
        }
      }

      setIsLoggingIn(false);
      return { success: true };
    }
      
      setIsLoggingIn(false);
      return { success: false, error: 'Pendaftaran gagal.' };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Terjadi kesalahan saat mendaftar.';
      setError(errorMessage);
      setIsLoggingIn(false);
      return { success: false, error: errorMessage };
    }
  };

  const login = async (email: string, password: string) => {
  setIsLoggingIn(true);
  setError(null);

  try {
    const { data: { session }, error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      setError(error.message);
      return { success: false, error: error.message };
    }

    // ✅ PERBAIKAN: fetch profile setelah login sukses
    if (session?.user) {
      await fetchProfileAndSetUser(session.user, session.user.id);

      // set akun aktif dan status
      setActiveAccountId(session.user.id);
      setStatus('authenticated');
    }

    return { success: true };

  } catch (err) {
    const message = err instanceof Error ? err.message : "Login gagal.";
    setError(message);
    return { success: false, error: message };
  } finally {
    setIsLoggingIn(false);
  }
};

  const isLoggingOutRef = useRef(false);

const logout = async () => {
  await supabase.auth.signOut();

  setActiveAccountId(null);
  setStatus('unauthenticated');

};
  const switchAccount = async (accountId: string) => {
    const account = accounts.find(acc => acc.user.id === accountId);
    if (!account) return;
    const { error } = await supabase.auth.setSession(account.session);
    if (error) {
      setError(error.message);
      return;
    }
    setActiveAccountId(accountId);
  };

  const addAccount = async (email: string, password: string) => {
    setIsLoggingIn(true);
    setError(null);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setError(error.message);
        return { success: false, error: error.message };
      }
      return { success: true };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An error occurred during login';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setIsLoggingIn(false);
    }
  };

  const removeAccount = async (accountId: string) => {
    setAccounts(prev => prev.filter(acc => acc.user.id !== accountId));
    if (activeAccountId === accountId) {
      const remainingAccount = accounts.find(acc => acc.user.id !== accountId);
      if (remainingAccount) {
        await switchAccount(remainingAccount.user.id);
      } else {
        setActiveAccountId(null);
        setStatus('unauthenticated');
      }
    }
  };
  
  const resetPassword = async (email: string) => {
    setError(null);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) {
        setError(error.message);
        return { success: false, error: error.message };
      }
      return { success: true };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Terjadi kesalahan saat mengirim email reset password.';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  const updateProfile = async (data: any) => {
    if (!user) return { success: false, error: 'User not authenticated' };
    setError(null);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ ...data, updated_at: new Date().toISOString() })
        .eq('id', user.id);
      if (error) {
        setError(error.message);
        return { success: false, error: error.message };
      }
      setProfileFetched(prev => {
        const newSet = new Set(prev);
        newSet.delete(user.id);
        return newSet;
      });
      await fetchProfileAndSetUser(user, user.id);
      return { success: true };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Terjadi kesalahan saat memperbarui profil.';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  const clearError = useCallback(() => setError(null), []);

  // Fungsi kompatibilitas
  const signIn = async (email: string, password: string) => {
    const result = await login(email, password);
    return { error: result.error ? { message: result.error, status: 400, name: 'AuthApiError' } as AuthError : null };
  };
  const signUp = async (email: string, password: string, metadata: { name: string; role: string }, additionalData?: any) => {
    const result = await register(email, password, metadata.name, metadata.role, additionalData);
    return { error: result.error ? ({ message: result.error, status: 400, name: "AuthApiError" } as AuthError) : null };
  };
  const signOut = () => logout();
  
  const value: AuthContextType = {
    user, session, status,
    isLoading: status === 'loading' && !isInitialized,
    isLoggingIn, error,
    accounts, activeAccountId,
    login, register, logout, switchAccount, addAccount, removeAccount,
    resetPassword, signIn, signOut, signUp, updateProfile, clearError,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};