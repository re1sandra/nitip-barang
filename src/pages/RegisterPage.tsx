import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { 
  User, 
  Mail, 
  Lock, 
  Phone, 
  MapPin, 
  Calendar, 
  Briefcase, 
  Store, 
  Camera, 
  Eye, 
  EyeOff, 
  X, 
  Package, 
  Building, 
  ArrowLeft, 
  AlertCircle, 
  CheckCircle, 
  Banknote,
  LucideIcon, 
  Check
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabaseClient';

type RoleKey = 'customer' | 'traveler' | 'pos';

interface Role {
  key: RoleKey;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
}

interface BaseFormData {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  phone: string;
  address: string;
  city: string;
  bio: string;
  date_of_birth: string;
  photo_url: string;
}

interface TravelerFormData extends BaseFormData {
  from_city: string;
  to_city: string;
  travel_date: string;
  capacity: string;
  price: string;
  vehicle_type: string;
}

interface PosFormData extends BaseFormData {
  pos_name: string;
  pos_address: string;
  operating_hours: string;
}

type FormData = TravelerFormData | PosFormData | BaseFormData;

// --- CONSTANTS ---

const ROLES: Role[] = [
  { 
    key: 'customer', 
    title: 'Customer', 
    description: 'Kirim dan titip beli barang', 
    icon: User, 
    color: 'bg-blue-100 text-blue-600 border-blue-300' 
  },
  { 
    key: 'traveler', 
    title: 'Mitra Traveler', 
    description: 'Dapatkan penghasilan dari perjalanan', 
    icon: Briefcase, 
    color: 'bg-green-100 text-green-600 border-green-300' 
  },
  { 
    key: 'pos', 
    title: 'Mitra Pos', 
    description: 'Jadikan lokasi Anda titik ambil barang', 
    icon: Store, 
    color: 'bg-orange-100 text-orange-600 border-orange-300' 
  },
];

// --- VALIDATION UTILITIES ---

const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const validatePhone = (phone: string): boolean => {
  return phone.length >= 10 && phone.length <= 15;
};

const validatePassword = (password: string): boolean => {
  return password.length >= 6;
};

// --- MAIN COMPONENT ---

const RegisterPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { register, status, error: authError, clearError } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // --- STATE MANAGEMENT ---
  const [selectedRole, setSelectedRole] = useState<RoleKey | null>(null);
  const [formData, setFormData] = useState<FormData>({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
    address: "",
    city: "",
    bio: "",
    date_of_birth: "",
    photo_url: "",
    from_city: "",
    to_city: "",
    travel_date: "",
    capacity: "",
    price: "",
    vehicle_type: "",
    pos_name: "",
    pos_address: "",
    operating_hours: "",
  });
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>('');
  const [successMessage, setSuccessMessage] = useState<string>('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

  // --- EFFECTS ---
  useEffect(() => {
    clearError();
    setError('');
  }, [selectedRole, clearError]);

  useEffect(() => {
    if (authError) {
      setError(authError);
    }
  }, [authError]);

  useEffect(() => {
    const path = location.pathname;
    if (path.includes('/traveler')) setSelectedRole('traveler');
    else if (path.includes('/pos')) setSelectedRole('pos');
    else if (path.includes('/customer')) setSelectedRole('customer');
  }, [location.pathname]);
  
  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ 
      ...prev, 
      [name]: (name === 'phone' || name === 'capacity' || name === 'price') ? value.replace(/[^0-9]/g, '') : value 
    }));
  }, []);

  const handlePhotoUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.match('image.*')) {
      setError('Hanya file gambar yang diperbolehkan');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Ukuran file maksimal 5MB');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => setPhotoPreview(reader.result as string);
    reader.readAsDataURL(file);

    setUploadingPhoto(true);
    setError('');

    try {
      const base64 = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.readAsDataURL(file);
      });
      setFormData(prev => ({ ...prev, photo_url: base64 }));
    } catch (error: any) {
      setError(error.message || 'Gagal memproses foto');
    } finally {
      setUploadingPhoto(false);
    }
  }, []);

  const handleRemovePhoto = useCallback(() => {
    setPhotoPreview(null);
    setFormData(prev => ({ ...prev, photo_url: "" }));
    if (fileInputRef.current) fileInputRef.current.value = '';
  }, []);

  const getCoordinates = async (city: string) => {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(city)}`
    );
    const data = await res.json();

    if (!data || data.length === 0) return null;

    return {
      lat: parseFloat(data[0].lat),
      lng: parseFloat(data[0].lon),
    };
  } catch (err) {
    console.error("Geocoding error:", err);
    return null;
  }
};

  const handleRegister = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    clearError();

    if (!selectedRole) {
      setError("Silakan pilih peran Anda terlebih dahulu.");
      return;
    }
    
    // --- VALIDATION ---
    if (!formData.name.trim() || !formData.email.trim() || !formData.password || !formData.phone.trim()) {
      setError("Semua field wajib harus diisi.");
      return;
    }
    if (!validateEmail(formData.email)) {
      setError("Format email tidak valid.");
      return;
    }
    if (!validatePassword(formData.password)) {
      setError("Password minimal 6 karakter.");
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError("Password tidak cocok!");
      return;
    }
    if (!validatePhone(formData.phone)) {
      setError("Nomor telepon harus antara 10-15 digit.");
      return;
    }

    // Validasi khusus role
    if (selectedRole === 'traveler') {
      const travelerData = formData as TravelerFormData; // Sudah benar
      if (!travelerData.date_of_birth || !travelerData.address.trim() || !travelerData.city.trim() || 
          !travelerData.from_city.trim() || !travelerData.to_city.trim() || !travelerData.travel_date || !travelerData.capacity || !travelerData.price) {
        setError("Semua field untuk Mitra Traveler harus diisi.");
        return;
      }
      const age = Math.floor((new Date().getTime() - new Date(travelerData.date_of_birth).getTime()) / (365.25 * 24 * 60 * 60 * 1000));
      if (age < 17) {
        setError("Usia minimal 17 tahun untuk menjadi Mitra Traveler.");
        return;
      }
      
     const capacity = parseInt(travelerData.capacity);
const vehicle = travelerData.vehicle_type;

if (vehicle === "motor" && capacity > 5) {
  setError("Motor maksimal 5kg.");
  return;
}

if (vehicle === "mobil" && capacity > 50) {
  setError("Mobil maksimal 50kg.");
  return;
}

if (vehicle === "bus" && capacity > 200) {
  setError("Bus maksimal 200kg.");
  return;
}

if (vehicle === "kereta" && capacity > 500) {
  setError("Kereta maksimal 500kg.");
  return;
}

if (vehicle === "pesawat" && capacity > 1000) {
  setError("Pesawat maksimal 1000kg.");
  return;
}
      const price = parseInt(travelerData.price);
      if (isNaN(capacity) || capacity < 1) {
        setError("Kapasitas barang harus berupa angka minimal 1.");
        return;
      }
      if (isNaN(price) || price < 1000) {
        setError("Tarif per kg harus berupa angka minimal 1000.");
        return;
      }
      if (new Date(travelerData.travel_date) < new Date(new Date().toDateString())) {
        setError("Tanggal perjalanan tidak boleh di masa lalu.");
        return;
      }
    }

    if (selectedRole === 'pos') {
      const posData = formData as PosFormData; // <--- TAMBAHKAN INI
      if (!posData.pos_name.trim() || !posData.pos_address.trim() || !posData.operating_hours.trim() || !posData.city.trim() || !formData.date_of_birth) {
        setError("Semua field untuk Mitra Pos harus diisi.");
        return;
      }
      if (new Date(formData.date_of_birth) > new Date()) {
        setError("Tanggal lahir tidak boleh di masa depan.");
        return;
      }
    }
    
    if (selectedRole === 'customer') {
      if (!formData.address.trim() || !formData.city.trim() || !formData.date_of_birth) {
        setError("Alamat, kota, dan tanggal lahir harus diisi.");
        return;
      }
      const age = Math.floor((new Date().getTime() - new Date(formData.date_of_birth).getTime()) / (365.25 * 24 * 60 * 60 * 1000));
      if (age < 17) {
        setError("Usia minimal 17 tahun untuk mendaftar sebagai Customer.");
        return;
      }
    }

    // --- SUBMISSION ---
    setIsLoading(true);
    setSuccessMessage('');

    try {
      const additionalData: any = {
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        address: formData.address.trim(),
        city: formData.city.trim(),
        bio: formData.bio.trim(),
        date_of_birth: formData.date_of_birth,
        photo_url: formData.photo_url,
      };

      if (selectedRole === 'traveler') {
    const travelerData = formData as TravelerFormData;

    const fromCoords = await getCoordinates(travelerData.from_city);
    const toCoords = await getCoordinates(travelerData.to_city);

    if (!fromCoords || !toCoords) {
      setError("Gagal mendapatkan koordinat kota.");
      return;
    }

    additionalData.from_lat = fromCoords.lat;
    additionalData.from_lng = fromCoords.lng;
    additionalData.to_lat = toCoords.lat;
    additionalData.to_lng = toCoords.lng;
        additionalData.from_city = travelerData.from_city.trim();
        additionalData.to_city = travelerData.to_city.trim();
        additionalData.travel_date = travelerData.travel_date;
        additionalData.capacity_kg = parseInt(travelerData.capacity);
        additionalData.price = parseInt(travelerData.price);
        additionalData.vehicle_type = travelerData.vehicle_type;
      }

     if (selectedRole === 'pos') {
  const posData = formData as PosFormData;

  const coords = await getCoordinates(posData.city);

  if (!coords) {
    setError("Gagal mendapatkan koordinat kota.");
    return;
  }

  additionalData.latitude = coords.lat;
  additionalData.longitude = coords.lng;
  additionalData.business_name = posData.pos_name.trim();
  additionalData.address = posData.pos_address.trim();
  additionalData.operating_hours = posData.operating_hours.trim();
  additionalData.contact_person = posData.name.trim();
  additionalData.contact_phone = posData.phone.trim();
  additionalData.city = posData.city.trim(); // 🔥 WAJIB
}

      const result = await register(
        formData.email.trim(), 
        formData.password, 
        formData.name.trim(),
        selectedRole,
        additionalData
      );
    
     if (result.success) {
  setSuccessMessage(
    'Pendaftaran berhasil! Akun Anda sedang menunggu verifikasi admin.'
  );
        
        setFormData({
        name: "", email: "", password: "", confirmPassword: "", phone: "",
        address: "", city: "", bio: "", date_of_birth: "", photo_url: "",
        from_city: "", to_city: "", travel_date: "", capacity: "", price: "",
        vehicle_type: "",
        pos_name: "", pos_address: "", operating_hours: ""
      });
        setPhotoPreview(null);
      } else {
        setError(result.error || 'Pendaftaran gagal. Silakan coba lagi.');
      }
    } catch (err: any) {
      setError(err.message || 'Terjadi kesalahan saat mendaftar. Silakan coba lagi.');
    } finally {
      setIsLoading(false);
    }
  }, [selectedRole, formData, register, clearError, navigate]);

  // --- RENDER HELPERS (Memoized for Performance) ---
  const renderInput = useMemo(() => (props: {
    icon: LucideIcon;
    type: string;
    name: string;
    value: string;
    placeholder: string;
    required?: boolean;
    min?: string;
    max?: string;
    pattern?: string;
    inputMode?: 'numeric' | 'text';
  }) => (
    <div className="relative">
      <props.icon className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
      <input 
        {...props}
        onChange={handleChange}
        className="w-full pl-12 pr-4 py-4 bg-background/50 border border-border rounded-xl text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent disabled:opacity-50"
        disabled={isLoading}
      />
    </div>
  ), [handleChange, isLoading]);

  const renderPasswordField = useMemo(() => (props: {
    name: string;
    value: string;
    placeholder: string;
    show: boolean;
    onToggle: () => void;
  }) => (
    <div className="relative">
      <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
      <input 
        type={props.show ? "text" : "password"}
        name={props.name}
        value={props.value}
        onChange={handleChange}
        className="w-full pl-12 pr-12 py-4 bg-background/50 border border-border rounded-xl text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent disabled:opacity-50"
        placeholder={props.placeholder}
        required
        disabled={isLoading}
      />
      <button 
        type="button" 
        onClick={props.onToggle} 
        className="absolute right-4 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground focus:outline-none disabled:opacity-50"
        disabled={isLoading}
      >
        {props.show ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
      </button>
    </div>
  ), [handleChange, isLoading]);

  const renderPhotoUpload = useMemo(() => (
    <div className="mb-4">
      <label className="text-sm font-medium text-foreground mb-2 block">
        Foto Profil <span className="text-muted-foreground">(Opsional)</span>
      </label>
      <div className="flex items-center gap-4">
        {photoPreview ? (
          <div className="relative w-24 h-24 rounded-full overflow-hidden border-2 border-border">
            <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
            <button 
              type="button" 
              onClick={handleRemovePhoto} 
              className="absolute top-0 right-0 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
              disabled={isLoading || uploadingPhoto}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button 
            type="button" 
            onClick={() => fileInputRef.current?.click()} 
            className="w-24 h-24 rounded-full border-2 border-dashed border-border flex flex-col items-center justify-center hover:bg-muted transition-colors disabled:opacity-50" 
            disabled={isLoading || uploadingPhoto}
          >
            {uploadingPhoto ? (
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
            ) : (
              <>
                <Camera className="w-6 h-6 text-muted-foreground mb-1" />
                <span className="text-xs text-muted-foreground">Upload</span>
              </>
            )}
          </button>
        )}
        <input 
          ref={fileInputRef} 
          type="file" 
          accept="image/*" 
          onChange={handlePhotoUpload} 
          className="hidden" 
          disabled={isLoading || uploadingPhoto}
        />
        <div>
          <p className="text-sm text-foreground">Upload foto profil</p>
          <p className="text-xs text-muted-foreground">Format: JPG, PNG. Maksimal 5MB</p>
        </div>
      </div>
    </div>
  ), [photoPreview, handleRemovePhoto, handlePhotoUpload, isLoading, uploadingPhoto]);

  const renderRoleSpecificFields = useMemo(() => {
    if (!selectedRole) return null;

    if (selectedRole === 'traveler') {
      const travelerData = formData as TravelerFormData;
      return (
        <>
          {renderPhotoUpload}
          {renderInput({ icon: Calendar, type: "date", name: "date_of_birth", value: travelerData.date_of_birth, placeholder: "Tanggal Lahir", required: true, max: new Date().toISOString().split('T')[0] })}
          {renderInput({ icon: MapPin, type: "text", name: "address", value: travelerData.address, placeholder: "Alamat Lengkap", required: true })}
          {renderInput({ icon: MapPin, type: "text", name: "city", value: travelerData.city, placeholder: "Kota", required: true })}
          
          <div className="relative">
  <Briefcase className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
  <select
    name="vehicle_type"
    value={travelerData.vehicle_type}
    onChange={handleChange}
    className="w-full pl-12 pr-4 py-4 bg-background/50 border border-border rounded-xl text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
    required
  >
    <option value="">Pilih Kendaraan</option>
    <option value="motor">Motor</option>
    <option value="mobil">Mobil</option>
    <option value="bus">Bus</option>
    <option value="kereta">Kereta</option>
    <option value="pesawat">Pesawat</option>
  </select>
</div>

          <div className="border-t pt-4 mt-4">
            <h4 className="font-medium text-foreground mb-3">Rute Perjalanan Utama Anda</h4>
            {renderInput({ icon: MapPin, type: "text", name: "from_city", value: travelerData.from_city, placeholder: "Kota Asal (contoh: Jakarta)", required: true })}
            {renderInput({ icon: MapPin, type: "text", name: "to_city", value: travelerData.to_city, placeholder: "Kota Tujuan (contoh: Surabaya)", required: true })}
            {renderInput({ icon: Calendar, type: "date", name: "travel_date", value: travelerData.travel_date, placeholder: "Tanggal Perjalanan", required: true, min: new Date().toISOString().split('T')[0] })}
            <div className="relative">
              <Package className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
              <input 
                type="text" 
                name="capacity" 
                value={travelerData.capacity} 
                onChange={handleChange} 
                className="w-full pl-12 pr-12 py-4 bg-background/50 border border-border rounded-xl text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent disabled:opacity-50" 
                placeholder="Kapasitas Barang" 
                required 
                inputMode="numeric" 
                pattern="[0-9]*" 
                disabled={isLoading}
              />
              <span className="absolute right-4 top-1/2 transform -translate-y-1/2 text-muted-foreground text-sm">kg</span>
            </div>
            <div className="relative mt-4">
              <Banknote className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
              <input 
                type="text" 
                name="price" 
                value={travelerData.price} 
                onChange={handleChange} 
                className="w-full pl-12 pr-16 py-4 bg-background/50 border border-border rounded-xl text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent disabled:opacity-50" 
                placeholder="Tarif per Kg" 
                required 
                inputMode="numeric" 
                pattern="[0-9]*" 
                disabled={isLoading}
              />
              <span className="absolute right-4 top-1/2 transform -translate-y-1/2 text-muted-foreground text-sm">/kg</span>
            </div>
          </div>
          
          <div className="relative">
            <User className="absolute left-4 top-3 text-muted-foreground w-5 h-5" />
            <textarea 
              name="bio" 
              value={travelerData.bio} 
              onChange={handleChange} 
              className="w-full pl-12 pr-4 py-4 bg-background/50 border border-border rounded-xl text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent min-h-[100px] resize-none disabled:opacity-50" 
              placeholder="Bio (opsional)"
              rows={3}
              disabled={isLoading}
            />
          </div>
        </>
      );
    }

    if (selectedRole === 'pos') {
      const posData = formData as PosFormData;
      return (
        <>
          {renderPhotoUpload}
          {renderInput({ icon: Store, type: "text", name: "pos_name", value: posData.pos_name, placeholder: "Nama Usaha / Pos", required: true })}
          {renderInput({ icon: MapPin, type: "text", name: "pos_address", value: posData.pos_address, placeholder: "Alamat Lengkap Pos", required: true })}
          {renderInput({ icon: MapPin, type: "text", name: "city", value: posData.city, placeholder: "Kota", required: true })}
          {renderInput({ icon: Calendar, type: "text", name: "operating_hours", value: posData.operating_hours, placeholder: "Jam Operasional (contoh: 08:00 - 20:00)", required: true })}
          {/* DITAMBAHKAN: Field Tanggal Lahir untuk Mitra Pos */}
          {renderInput({ icon: Calendar, type: "date", name: "date_of_birth", value: formData.date_of_birth, placeholder: "Tanggal Lahir", required: true, max: new Date().toISOString().split('T')[0] })}
        </>
      );
    }

    if (selectedRole === 'customer') {
      return (
        <>
          {renderPhotoUpload}
          {renderInput({ icon: MapPin, type: "text", name: "address", value: formData.address, placeholder: "Alamat Lengkap", required: true })}
          {renderInput({ icon: MapPin, type: "text", name: "city", value: formData.city, placeholder: "Kota", required: true })}
          {/* DITAMBAHKAN: Field Tanggal Lahir untuk Customer */}
          {renderInput({ icon: Calendar, type: "date", name: "date_of_birth", value: formData.date_of_birth, placeholder: "Tanggal Lahir", required: true, max: new Date().toISOString().split('T')[0] })}
        </>
      );
    }

    return null;
  }, [selectedRole, formData, renderInput, renderPhotoUpload, handleChange, isLoading]);

  const currentRoleData = useMemo(() => ROLES.find(role => role.key === selectedRole), [selectedRole]);

  // --- MAIN JSX ---
  return (
    <div className="relative min-h-screen overflow-hidden via-blue-300 to-secondary/40">
      {/* Animated background blobs */}
      <div className="absolute top-0 -left-4 w-72 h-72 bg-secondary/20 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
      <div className="absolute top-0 -right-4 w-72 h-72 bg-blue-400/20 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
      <div className="absolute -bottom-8 left-20 w-72 h-72 bg-primary/20 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>

      <div className="relative z-10 flex items-center justify-center min-h-screen p-4">
        <div className="w-full max-w-lg">
          <Button 
            variant="ghost" 
            className="mb-6 text-primary hover:bg-primary/10 hover:text-primary-foreground" 
            onClick={() => navigate(`/login${location.search}`)}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />Kembali
          </Button>

          <div className="bg-card/80 backdrop-blur-lg rounded-3xl shadow-2xl p-8 border border-border">
            <div className="text-center mb-8">
              <div className="w-20 h-20 bg-primary/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                {currentRoleData ? (
                  <currentRoleData.icon className="w-10 h-10 text-primary" />
                ) : (
                  <Building className="w-10 h-10 text-primary" />
                )}
              </div>
              <h2 className="text-3xl font-black text-foreground mb-2">
                {currentRoleData ? `Daftar ${currentRoleData.title}` : 'Bergabung Bersama Kami'}
              </h2>
              <p className="text-muted-foreground">
                {currentRoleData 
                  ? `Lengkapi formulir untuk menjadi ${currentRoleData.title}.` 
                  : 'Pilih peran Anda untuk memulai.'
                }
              </p>
            </div>

            {!selectedRole && (
              <div className="mb-8">
                <label className="text-sm font-medium text-foreground mb-3 block">
                  Daftar Sebagai:
                </label>
                <div className="grid grid-cols-1 gap-3">
                  {ROLES.map((role) => (
                    <button 
                      key={role.key} 
                      type="button" 
                      onClick={() => setSelectedRole(role.key)} 
                      className={`p-4 rounded-xl border-2 text-left flex items-center gap-3 transition-all ${
                        selectedRole === role.key 
                          ? `${role.color} border-opacity-100` 
                          : 'border-border hover:border-primary/50 bg-background'
                      }`}
                    >
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                        selectedRole === role.key ? 'bg-white/30' : 'bg-muted'
                      }`}>
                        <role.icon className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-semibold">{role.title}</h4>
                        <p className="text-xs opacity-80">{role.description}</p>
                      </div>
                      {selectedRole === role.key && <Check className="w-5 h-5 ml-auto" />}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Error and Success Messages */}
            {error && (
              <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm mb-6" role="alert">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}
            {successMessage && (
              <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg text-green-600 text-sm mb-6" role="status">
                <CheckCircle className="w-4 h-4 flex-shrink-0" />
                <span>{successMessage}</span>
              </div>
            )}

            <form onSubmit={handleRegister} className="space-y-5" noValidate>
              {/* Basic Information */}
              {renderInput({ icon: User, type: "text", name: "name", value: formData.name, placeholder: "Nama Lengkap", required: true })}
              {renderInput({ icon: Mail, type: "email", name: "email", value: formData.email, placeholder: "Email", required: true })}
              {renderInput({ icon: Phone, type: "tel", name: "phone", value: formData.phone, placeholder: "Nomor Telepon", required: true, inputMode: "numeric", pattern: "[0-9]*" })}

              {/* Role Specific Fields */}
              {renderRoleSpecificFields}
              
              {/* Password Fields */}
              {renderPasswordField({ 
                name: "password", 
                value: formData.password, 
                placeholder: "Kata Sandi (minimal 6 karakter)", 
                show: showPassword, 
                onToggle: () => setShowPassword(!showPassword) 
              })}
              {renderPasswordField({ 
                name: "confirmPassword", 
                value: formData.confirmPassword, 
                placeholder: "Konfirmasi Kata Sandi", 
                show: showConfirmPassword, 
                onToggle: () => setShowConfirmPassword(!showConfirmPassword) 
              })}
              
              <Button 
                type="submit" 
                className="w-full btn-gradient border-0 font-bold py-4 rounded-xl transition-all duration-300 shadow-lg" 
                disabled={isLoading || uploadingPhoto}
              >
                {isLoading ? 'Mendaftar...' : uploadingPhoto ? 'Mengupload Foto...' : 'Daftar Sekarang'}
              </Button>
            </form>

            <p className="text-center text-muted-foreground text-sm mt-6">
              Sudah punya akun?{" "}
              <Link 
                to={selectedRole ? `/login/${selectedRole}${location.search}` : `/login${location.search}`} 
                className="text-primary font-bold hover:underline"
              >
                Masuk
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;