import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { supabase } from '../lib/supabaseClient';
import { Bike } from "lucide-react"; 

// Icons from lucide-react
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Car,
  CheckCircle,
  Loader2,
  MapPin,
  Package,
  Plane,
  Shield,
  Star,
  Train,
  Truck,
  User,
  AlertCircle
} from 'lucide-react';

// Type definitions
interface Traveler {
  id: string;
  name: string;
  email: string;
  photo_url?: string;
  bio?: string;
  rating: number;
  trips: number;
  verified: boolean;
}

interface Route {
  id: string;
  traveler_id: string;
  from_city: string;
  from_province: string;
  to_city: string;
  to_province: string;
  travel_date: string;
  transport_type: 'motor' | 'mobil' | 'kereta' | 'pesawat';
  price_per_kg: number;
  available_kg: number;
}

interface PosPartner {
  id: string;
  name: string;
  address: string;
  city: string;
  province: string;
  phone: string;
}

interface TravelerWithRoute extends Traveler {
  traveler_id: string;
  route: Route;
  user_id: string;
}

interface FormData {
  itemName: string;
  itemLink: string;
  itemCategory: string;
  customCategory: string;
  estimatedPrice: string;
  itemWeight: string;
  itemDescription: string;
  fromCity: string;
  toCity: string;
  selectedTraveler: TravelerWithRoute | null;
  transportType: 'motor' | 'mobil' | 'kereta' | 'pesawat';
  selectedPosId: string | null;
  postSize: 's' | 'm' | 'l' | 'xl' | 'xxl';
  itemQuantity: string;
  itemImage?: File | null; 
  itemImageUrl?: string;
}

type SizeKey = 's' | 'm' | 'l' | 'xl' | 'xxl';
// Button component (if not using a UI library)
const Button: React.FC<{
  children: React.ReactNode;
  variant?: 'default' | 'outline' | 'destructive';
  size?: 'default' | 'sm' | 'lg';
  disabled?: boolean;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  className?: string; 
}> = ({ 
  children, 
  variant = 'default', 
  size = 'default',
  disabled = false,
  onClick,
  type = 'button',
  className = ''
}) => {
  const baseClasses = 'inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none';
  
  const variants = {
    default: 'bg-blue-600 text-white hover:bg-blue-700',
    outline: 'border border-gray-300 bg-white hover:bg-gray-50',
    destructive: 'bg-red-600 text-white hover:bg-red-700'
  };
  
  const sizes = {
    default: 'h-10 py-2 px-4',
    sm: 'h-9 px-3',
    lg: 'h-11 px-8'
  };

  return (
    <button
      type={type}
      className={`${baseClasses} ${variants[variant]} ${sizes[size]} ${className}`}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
};

 const safeNumber = (val: any) => {
    const num = Number(val);
    return isNaN(num) ? 0 : num;
  };

const TitipBeliPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [orderStatus, setOrderStatus] = useState<
  | 'idle'
  | 'WAITING_PAYMENT'
  | 'PAID_ESCROW'
  | 'ITEM_RECEIVED_BY_TRAVELER'
  | 'IN_TRANSIT'
  | 'ARRIVED_AT_POS'
  | 'READY_TO_PICKUP'
  | 'COMPLETED'
  | 'DISPUTE'
  | 'REFUNDED'
>('idle');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRestored, setIsRestored] = useState(false);
  const [isAgreed, setIsAgreed] = useState(false);
  

  const [formData, setFormData] = useState<FormData>({
  itemName: '',
  itemLink: '',
  itemCategory: '',
  customCategory: '',
  estimatedPrice: '',
  itemWeight: '',
  itemDescription: '',
  fromCity: '',
  toCity: '',
  selectedTraveler: null,
  transportType: 'motor',
  selectedPosId: null,
  itemQuantity: '',
  postSize: 'm', // ✅ TAMBAHKAN INI
});

  const [travelers, setTravelers] = useState<Traveler[]>([]);
  const [routes, setRoutes] = useState<Route[]>([]);
  const [posPartners, setPosPartners] = useState<PosPartner[]>([]);
  const [travelerAccounts, setTravelerAccounts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
const sizeWeightMap: Record<SizeKey, { min: number; max: number; value: number }> = {
  s: { min: 0, max: 1, value: 0.5 },
  m: { min: 1, max: 3, value: 2 },
  l: { min: 3, max: 5, value: 4 },
  xl: { min: 5, max: 10, value: 7 },
  xxl: { min: 10, max: 20, value: 15 }
};

const uploadImage = async (file?: File | null) => {
  if (!file) {
    throw new Error("File gambar tidak ditemukan");
  }

  if (!file.name) {
    throw new Error("File tidak valid");
  }

  const fileExt = file.name.split('.').pop() || "jpg";
  const fileName = `item-${Date.now()}.${fileExt}`;

  const { error } = await supabase.storage
    .from("item-images")
    .upload(fileName, file, {
      contentType: file.type || "image/jpeg",
    });

  if (error) throw error;

  const { data } = supabase.storage
    .from("item-images")
    .getPublicUrl(fileName);

  return data.publicUrl;
};

  useEffect(() => {
  if (!formData.postSize) return;

  const mapKey = formData.postSize as SizeKey;
  const sizeData = sizeWeightMap[mapKey];

  if (sizeData) {
    setFormData(prev => ({
      ...prev,
      itemWeight: sizeData.value.toString()
    }));
  }
}, [formData.postSize]);

  // ==================== DATA FETCHING ====================
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        const [profilesRes, routesRes, posRes, travelersRes] = await Promise.all([
          supabase.from('profiles').select('*'),
          supabase.from('traveler_routes').select('*'),
          supabase.from('pos_partners').select('*'),
          supabase.from('travelers').select('*')
        ]);

        if (profilesRes.error) throw profilesRes.error;
        if (routesRes.error) throw routesRes.error;
        if (posRes.error) throw posRes.error;

        setTravelers(profilesRes.data || []);
        setRoutes(routesRes.data || []);
        setTravelerAccounts(travelersRes.data || []);
        setPosPartners(posRes.data || []);

        // Pre-fill form dari URL params jika ada
        const from = searchParams.get('from');
        const to = searchParams.get('to');
        if (from && to) {
          setFormData(prev => ({ ...prev, fromCity: from, toCity: to }));
        }
      } catch (err: any) {
        console.error('Failed to fetch data:', err);
        setError(err.message || 'Gagal memuat data traveler');
        toast.error('Gagal memuat data traveler');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [searchParams]);

  // ==================== RESTORE DATA DARI LOCALSTORAGE ====================
  useEffect(() => {
  try {
    const savedForm = localStorage.getItem('titip_form');
    const savedStep = localStorage.getItem('titip_step');

    if (savedForm) {
      const parsedForm = JSON.parse(savedForm);

      setFormData(prev => {
        const weight = parseFloat(parsedForm.itemWeight);

        return {
          ...prev,
          ...parsedForm,
          estimatedPrice: parsedForm.estimatedPrice || prev.estimatedPrice,
          itemWeight:
            !parsedForm.itemWeight || isNaN(weight) || weight <= 0
              ? "0.1"
              : parsedForm.itemWeight
        };
      });

      setIsRestored(true);
    }

    if (savedStep) {
      const step = parseInt(savedStep);
      if (!isNaN(step) && step >= 1 && step <= 3) {
        setCurrentStep(step);
      }
    }
  } catch (error) {
    console.error('Error restoring form data:', error);
    localStorage.removeItem('titip_form');
    localStorage.removeItem('titip_step');
  }
}, []);

  // ==================== SIMPAN DATA KE LOCALSTORAGE ====================
  useEffect(() => {
    if (isRestored || formData.itemName || formData.fromCity || formData.toCity) {
      try {
        const { itemImage, ...safeForm } = formData;
localStorage.setItem('titip_form', JSON.stringify(safeForm));
        localStorage.setItem('titip_step', currentStep.toString());
      } catch (error) {
        console.error('Error saving form data:', error);
      }
    }
  }, [formData, currentStep, isRestored]);

  const fileToBase64 = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
  });
  // ==================== VALIDASI STEP ====================
  const canProceedToStep = (step: number) => {
  switch (step) {
    case 1:
      return true;

    case 2:
  console.log("VALID STEP 2:", {
    itemName: formData.itemName,
    estimatedPrice: formData.estimatedPrice,
    parsed: Number(formData.estimatedPrice),
    fromCity: formData.fromCity,
    toCity: formData.toCity
  });

  return !!(
    formData.itemName &&
    Number(formData.estimatedPrice) > 0 &&
    formData.fromCity &&
    formData.toCity
  );

    case 3:
      return !!(
        formData.itemName &&
        Number(formData.estimatedPrice) > 0 &&
        formData.fromCity &&
        formData.toCity &&
        formData.selectedTraveler   
      );

    default:
      return false;
  }
};

  // ==================== KOMBINASI DATA ====================
  const travelersWithRoutes = useMemo(() => {
    const results: TravelerWithRoute[] = [];

    travelerAccounts.forEach(travelerAccount => {
  const profile = travelers.find(
    p => p.id === travelerAccount.user_id
  );

  if (!profile) return;

  const travelerRoutes = routes.filter(
    route => route.traveler_id === travelerAccount.id
  );

  travelerRoutes.forEach(route => {
        results.push({
      ...profile,
      traveler_id: travelerAccount.id,
      user_id: travelerAccount.user_id, 
      route
    });
  });
});
console.log("SELECTED TRAVELER:", formData.selectedTraveler);


    return results;
  }, [travelers, routes, travelerAccounts]);

 const filteredTravelers = useMemo(() => {
  if (!formData.fromCity || !formData.toCity) return [];

  return travelersWithRoutes.filter(traveler => {
    const route = traveler.route;
    if (!route) return false;

    const normalize = (str: string) => str.trim().toLowerCase();

const clean = (str: string) =>
  str.toLowerCase().replace(/kota|kabupaten|kab\.?/g, "").trim();

const fromMatch =
  clean(route.from_city).includes(clean(formData.fromCity)) ||
  clean(formData.fromCity).includes(clean(route.from_city));

const toMatch =
  clean(route.to_city).includes(clean(formData.toCity)) ||
  clean(formData.toCity).includes(clean(route.to_city));

    const today = new Date().toISOString().split("T")[0];

    const weight = Number(formData.itemWeight || 0);

return (
  fromMatch &&
  toMatch &&
  route.travel_date >= today &&
  Number(route.available_kg) >= weight
);
  });
}, [
  travelersWithRoutes,
  formData.fromCity,
  formData.toCity,
  formData.itemWeight // ✅ TAMBAHKAN INI
]);

 const filteredPosPartners = useMemo(() => {
  const destination =
    formData.selectedTraveler?.route?.to_city || formData.toCity;

  if (!destination) return [];

  const normalizedDestination = destination.trim().toLowerCase();

  return posPartners.filter(pos => {
    if (!pos.city) return false;

    const normalizedCity = pos.city.trim().toLowerCase();

    // gunakan includes agar lebih fleksibel
    return (
      normalizedCity === normalizedDestination ||
      normalizedCity.includes(normalizedDestination)
    );
  });
}, [posPartners, formData.selectedTraveler, formData.toCity]);



  // ==================== PERHITUNGAN BIAYA ====================
  const calculatedCost = useMemo(() => {
  const itemPrice = Number(formData.estimatedPrice || 0);
  const weight = Number(formData.itemWeight || 0);

  const baseTransportMap = {
    motor: 15000,
    mobil: 25000,
    kereta: 20000,
    pesawat: 50000
  };

  const transportType =
    formData.selectedTraveler?.route?.transport_type ?? "motor";

  const baseFee = baseTransportMap[transportType];

  const weightRate = 3000;
  const weightFee = weight * weightRate;

  const fromProv = formData.selectedTraveler?.route?.from_province;
  const toProv = formData.selectedTraveler?.route?.to_province;

  const distanceFee =
    fromProv && toProv
      ? fromProv === toProv
        ? 10000
        : 30000
      : 0;

  // ✅ INI BIAYA JASA MURNI (USER PAID SERVICE)
  const serviceBase = baseFee + weightFee + distanceFee;

  // breakdown internal
  const platformFee = serviceBase * 0.2;
  const travelerShare = serviceBase * 0.7;
  const posShare = serviceBase * 0.1;

  // ✅ TOTAL YANG USER BAYAR (INI YANG BENAR)
  const total = itemPrice + serviceBase;

  console.log("CALC CHECK:", {
    fromProv,
    toProv,
    weight,
    baseFee,
    weightFee,
    distanceFee,
    serviceBase
  });

  return {
    itemPrice,
    serviceBase,
    platformFee,
    travelerShare,
    posShare,
    distanceFee,
    total, // <- ini total FINAL USER
    escrowAmount: total
  };
}, [formData]);

const selectedPos = posPartners.find(
  p => p.id === formData.selectedPosId
);
console.log("SELECTED POS ID:", formData.selectedPosId);
console.log("IS AGREED:", isAgreed);
  // ==================== EVENT HANDLERS ====================
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const nextStep = () => {
    if (currentStep < 3 && canProceedToStep(currentStep + 1)) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  // ==================== SUBMIT KE SUPABASE ====================
  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  console.log("SUBMIT DATA:", formData);

  if (currentStep < 3) {
    nextStep();
    return;
  }

  if (!formData.selectedTraveler) {
    toast.error('Silakan pilih traveler terlebih dahulu.');
    return;
  }

  if (!formData.selectedPosId) {
    toast.error("Silakan pilih Mitra POS terlebih dahulu.");
    return;
  }

   if (!formData.itemWeight || Number(formData.itemWeight) <= 0) {
  toast.error("Berat barang harus diisi dan lebih dari 0 kg");
  return;
}

  if (!isAgreed) {
    toast.error("Anda harus menyetujui syarat terlebih dahulu.");
    return;
  }

  try {
    setIsSubmitting(true);

    // ✅ AMBIL USER DI SINI
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      throw new Error("User tidak ditemukan. Silakan login ulang.");
    }

    // ✅ Ambil profil user
    const { data: userProfile, error: profileError } = await supabase
  .from('profiles')
  .select('name, phone')
  .eq('id', user.id)
  .maybeSingle();

if (profileError && profileError.code !== 'PGRST116') {
  console.warn(
    'Gagal mengambil profil, menggunakan data default:',
    profileError
  );
}

   const orderData = {
  customer_id: user.id,
  service_type: 'titip-beli',
  from_city: formData.fromCity,
  to_city: formData.toCity,
  post_size: formData.postSize,
  delivery_address: selectedPos?.address || "",
  from_address: null,
  to_address: null,
  item_name: formData.itemName,
  item_description: formData.itemDescription,
  category:
    formData.itemCategory === 'lainnya'
      ? formData.customCategory
      : formData.itemCategory,

 weight_kg: safeNumber(formData.itemWeight),
  item_price: safeNumber(calculatedCost.itemPrice),
  total_amount: safeNumber(calculatedCost.total),
  escrow_amount: safeNumber(calculatedCost.escrowAmount),
  service_fee: safeNumber(calculatedCost.serviceBase),
  platform_fee: safeNumber(calculatedCost.platformFee),
  distance_fee: safeNumber(calculatedCost.distanceFee),
  grand_total: safeNumber(calculatedCost.total),
  base_price: safeNumber(calculatedCost.itemPrice),
  jasa_total: safeNumber(calculatedCost.serviceBase),
  traveler_id: formData.selectedTraveler.traveler_id,
  route_id: formData.selectedTraveler.route.id,
  transport_type: formData.selectedTraveler.route.transport_type,
  pos_partner_id: formData.selectedPosId,
  status: 'pending',
  sender_name: userProfile?.name || 'Pengirim',
  sender_phone: userProfile?.phone || '-',
  recipient_name: userProfile?.name || 'Penerima',
  recipient_phone: userProfile?.phone || '-',
};

    if (!calculatedCost.itemPrice || calculatedCost.itemPrice <= 0) {
  throw new Error("Harga barang harus lebih dari Rp0");
}

console.log("FINAL STATUS:", orderData.status);

const file = formData.itemImage;

if (!file) {
  alert("Gambar belum dipilih");
  return;
}

let imageUrl = null;

if (formData.itemImage instanceof File) {
  imageUrl = await uploadImage(formData.itemImage);
} else {
  console.warn("No image selected");
}

console.log("ITEM IMAGE DEBUG:", formData.itemImage);

    const { data: order, error: orderError } = await supabase
  .from("orders")
  .insert([{
    customer_id: user.id,
    service_type: 'titip-beli',

    from_city: formData.fromCity,
    to_city: formData.toCity,
    delivery_address: selectedPos?.address || "",
    post_size: formData.postSize,
    item_name: formData.itemName,
    item_description: formData.itemDescription,
    item_image_url: imageUrl,
    category: formData.itemCategory,
    weight_kg: safeNumber(formData.itemWeight),
    sender_name: userProfile?.name || 'Pengirim',
    recipient_name: userProfile?.name || 'Penerima',
    status: 'pending', 
    item_price: safeNumber(calculatedCost.itemPrice),
    total_amount: safeNumber(calculatedCost.total),
    traveler_id: formData.selectedTraveler.traveler_id,
    route_id: formData.selectedTraveler.route.id,
    pos_partner_id: formData.selectedPosId,
  }])
  .select()
  .single();
  

  if (orderError) throw new Error("ORDER: " + orderError.message);

  
  const getDistanceKm = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) *
    Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) ** 2;

  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

  const { data: shipment, error: shipmentError } = await supabase
  .from("shipments")
  .insert({
    customer_id: user.id,
    traveler_id: formData.selectedTraveler.user_id,
    pos_id: formData.selectedPosId,
    order_id: order.id,
    route_id: formData.selectedTraveler.route.id, // penting
    from_city: formData.fromCity,
    to_city: formData.toCity,
    package_type: "titip-beli",
    weight_kg: Number(formData.itemWeight), // penting
    total_cost: calculatedCost.total,
    status: "assigned"
  })
  .select()
  .single();

if (shipmentError) throw new Error("SHIPMENT: " + shipmentError.message);

  const { error: paymentError } = await supabase
  .from("payments")
  .insert({
    order_id: order.id,
    amount: calculatedCost.total,
    status: "pending",
  });

if (paymentError) throw new Error("PAYMENT: " + paymentError.message);


if (orderError || !order) {
  console.error("ORDER INSERT ERROR:", orderError);
  throw new Error((orderError as any)?.message || "Gagal membuat order");
}

  await supabase.
  from("activities").
  insert({
    user_id: user.id,
    order_id: order.id,
    type: "order_created",
    message: `Pesanan titip beli dibuat untuk ${formData.itemName}`
});

// ✅ BARU INSERT TRIP ASSIGNMENT
const { error: assignmentError } = await supabase
  .from("trip_assignments")
  .insert({
    order_id: order.id,
    traveler_id: formData.selectedTraveler.traveler_id,
    route_id: formData.selectedTraveler.route.id,
    pos_id: formData.selectedPosId,

    status: "assigned",

    total_jasa: calculatedCost.serviceBase,
    commission: calculatedCost.travelerShare,
    pos_fee: calculatedCost.posShare
  });

if (assignmentError) {
  console.error("ASSIGNMENT ERROR:", assignmentError);
  throw new Error(assignmentError.message);
}
      console.log("AUTH UID:", user?.id);
console.log("ORDER CUSTOMER_ID:", orderData.customer_id)

      localStorage.removeItem("titip_step");
      localStorage.removeItem("titip_form");
      
      toast.success('Pesanan berhasil dibuat!');
      
      setTimeout(() => {
        navigate(`/payment?order_id=${order.id}`);
      }, 2000);
      
    } catch (err: any) {
      console.error('Error creating order:', err);
      toast.error(err.message || 'Gagal membuat pesanan. Silakan coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // ==================== RENDER LOGIC ====================
  const getTransportIcon = (type: string) => {
    switch (type) {
      case 'motor': return <Bike className="w-5 h-5" />;
      case 'mobil': return <Truck className="w-5 h-5" />;
      case 'kereta': return <Train className="w-5 h-5" />;
      case 'pesawat': return <Plane className="w-5 h-5" />;
      default: return <Car className="w-5 h-5" />;
    }
  };

  const renderPosPartners = () => {
    if (!filteredPosPartners || filteredPosPartners.length === 0) return null;

    return (
      <div className="mt-6">
        <h3 className="font-semibold mb-4 flex items-center gap-2">
          <MapPin className="w-5 h-5 text-gray-600" />
          Mitra POS di Kota Tujuan
        </h3>

        <div className="space-y-4">
          {filteredPosPartners.map((pos: PosPartner) => (
            <motion.div
  key={pos.id}
  initial={{ opacity: 0, y: 10 }}
  animate={{ opacity: 1, y: 0 }}
  onClick={() => {
    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      pos.address + " " + pos.city
    )}`;
    window.open(url, "_blank");
  }}
  className="border rounded-lg p-4 bg-white hover:border-blue-400 hover:shadow-md transition-all cursor-pointer"
>
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center">
                  <MapPin className="w-6 h-6 text-gray-500" />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-lg">
                    {pos.name}
                  </h4>
                  <p className="text-sm text-gray-600 mt-1">
                    {pos.address}
                  </p>
                  <p className="text-sm text-gray-500">
                    {pos.city}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    );
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold mb-4">Detail Barang yang Ingin Dibeli</h2>
              
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Nama Barang *</label>
                  <input
                    type="text"
                    name="itemName"
                    value={formData.itemName}
                    onChange={handleInputChange}
                    className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Contoh: Oleh-oleh khas Bali"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-2">Link Barang (Opsional)</label>
                  <input
                    type="url"
                    name="itemLink"
                    value={formData.itemLink}
                    onChange={handleInputChange}
                    className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="https://tokopedia.com/..."
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-2">Kategori Barang *</label>
                  <select
                    name="itemCategory"
                    value={formData.itemCategory}
                    onChange={handleInputChange}
                    className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  >
                    <option value="">Pilih Kategori</option>
                    <option value="makanan">Makanan</option>
                    <option value="minuman">Minuman</option>
                    <option value="pakaian">Pakaian</option>
                    <option value="aksesoris">Aksesoris</option>
                    <option value="elektronik">Elektronik</option>
                    <option value="lainnya">Lainnya</option>
                  </select>
                </div>
                
                {formData.itemCategory === 'lainnya' && (
                  <div>
                    <label className="block text-sm font-medium mb-2">Kategori Custom *</label>
                    <input
                      type="text"
                      name="customCategory"
                      value={formData.customCategory}
                      onChange={handleInputChange}
                      className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Sebutkan kategori barang"
                      required={formData.itemCategory === 'lainnya'}
                    />
                  </div>
                )}
                
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Foto Barang (Opsional tapi disarankan)
                  </label>

                  <input
                    type="file"
                    accept="image/*"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;

                      const base64 = await fileToBase64(file);

                      setFormData(prev => ({
                        ...prev,
                        itemImage: file,
                        itemImageUrl: base64 // simpan preview
                      }));
                    }}
                  
                    className="w-full p-2 border rounded-lg"
                  />

                  {formData.itemImageUrl && (
  <img
    src={formData.itemImageUrl}
    alt="Preview"
    className="mt-3 w-32 h-32 object-cover rounded-lg border"
  />
)}
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Harga Barang (Rp)
                    </label>

                    <p className="text-xs text-gray-500 mb-2">
                    Contoh: Jika traveler membeli sepatu Rp500.000 maka isi 500000.
                    </p>
                  <input
                  type="text"
                  value={Number(formData.estimatedPrice || 0).toLocaleString("id-ID")}
                  onChange={(e) => {
                    const raw = e.target.value.replace(/\D/g, "");
                    setFormData(prev => ({
                      ...prev,
                      estimatedPrice: raw
                    }));
                  }}
                  className="w-full p-3 border rounded-lg"
                />
                </div>
                
                <div>
  <label className="block text-sm font-medium mb-2">Ukuran Barang *</label>
  <select
    name="postSize"
    value={formData.postSize}
    onChange={handleInputChange}
    className="w-full p-3 border rounded-lg"
  >
    <option value="s">Small (≤1kg)</option>
    <option value="m">Medium (1–3kg)</option>
    <option value="l">Large (3–5kg)</option>
    <option value="xl">XL (5–10kg)</option>
    <option value="xxl">XXL (10–20kg)</option>
  </select>
</div>
              </div>
              
              <div className="mt-4">
                <label className="block text-sm font-medium mb-2">Deskripsi Barang</label>
                <textarea
                  name="itemDescription"
                  value={formData.itemDescription}
                  onChange={handleInputChange}
                  rows={3}
                  className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Deskripsi detail barang yang ingin dibeli..."
                />
              </div>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold mb-4">Rute Perjalanan</h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Dari Kota *</label>
                  <input
                    type="text"
                    name="fromCity"
                    value={formData.fromCity}
                    onChange={handleInputChange}
                    className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Jakarta"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Ke Kota *</label>
                  <input
                    type="text"
                    name="toCity"
                    value={formData.toCity}
                    onChange={handleInputChange}
                    className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Surabaya"
                    required
                  />
                </div>
              </div>
            </div>
          </div>
        );
        
      case 2:
        return (
          <div className="space-y-6">
            <h2 className="text-xl font-bold mb-4">Pilih Traveler</h2>
            
            {loading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
              </div>
            ) : error ? (
              <div className="text-center py-8">
                <p className="text-red-500 mb-4">{error}</p>
                <Button onClick={() => window.location.reload()}>Coba Lagi</Button>
              </div>
            ) : filteredTravelers.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500 mb-4">Tidak ada traveler yang tersedia untuk rute ini</p>
                <Button variant="outline" onClick={() => navigate('/travelers')}>
                  Cari Traveler Lain
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredTravelers.map((traveler) => (
                  <motion.div
                    key={`${traveler.id}-${traveler.route.id}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`border rounded-lg p-4 cursor-pointer transition-all ${
                      formData.selectedTraveler?.traveler_id === traveler.traveler_id 
                        ? 'border-blue-500 bg-blue-50' 
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => setFormData(prev => ({ ...prev, selectedTraveler: traveler }))}
                  >
                    <div className="flex items-start gap-4">
                      <div className="relative">
                        {traveler.photo_url ? (
                          <img 
                            src={traveler.photo_url} 
                            alt={traveler.name}
                            className="w-16 h-16 rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center">
                            <User className="w-8 h-8 text-gray-400" />
                          </div>
                        )}
                        {traveler.verified && (
                          <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                            <CheckCircle className="w-3 h-3 text-white" />
                          </div>
                        )}
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-semibold text-lg">{traveler.name}</h3>
                          <div className="flex items-center gap-1 text-sm">
                            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                            <span>{traveler.rating}</span>
                            <span className="text-gray-500">({traveler.trips} trip)</span>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-2 text-sm text-gray-600 mb-3">
                          <div className="flex items-center gap-2">
                            <MapPin className="w-4 h-4" />
                            <a
                              href={`https://www.google.com/maps/dir/${encodeURIComponent(traveler.route.from_city)}/${encodeURIComponent(traveler.route.to_city)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="hover:underline text-blue-600"
                            >
                              {traveler.route.from_city} → {traveler.route.to_city}
                            </a>
                          </div>
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4" />
                            <span>{new Date(traveler.route.travel_date).toLocaleDateString('id-ID')}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            {getTransportIcon(traveler.route.transport_type)}
                            <span className="capitalize">{traveler.route.transport_type}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Package className="w-4 h-4" />
                            <span>Sisa {traveler.route.available_kg}kg</span>
                          </div>
                        </div>
                        
                        {traveler.bio && (
                          <p className="text-sm text-gray-600">{traveler.bio}</p>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
            
            {renderPosPartners()}
          </div>
        );
        
      case 3:
        return (
          <div className="space-y-6">
            <h2 className="text-xl font-bold mb-4">Konfirmasi & Pembayaran</h2>
            
            <div className="bg-gray-50 rounded-lg p-6">
              <h3 className="font-semibold mb-4">Ringkasan Pesanan</h3>
              
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Nama Barang:</span>
                  <span className="font-medium">{formData.itemName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Kategori:</span>
                  <span className="font-medium">
                    {formData.itemCategory === 'lainnya' ? formData.customCategory : formData.itemCategory}
                  </span>
                </div>
                <div className="flex justify-between">
  <span className="text-gray-600">Harga Barang:</span>
  <span className="font-medium">
    Rp {calculatedCost.itemPrice.toLocaleString('id-ID')}
  </span>
</div>

<div className="flex justify-between">
  <span className="text-gray-600">Biaya Layanan:</span>
  <span className="font-medium">
    Rp {calculatedCost.serviceBase.toLocaleString('id-ID')}
  </span>
</div>

                <div className="border-t pt-3">
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total Pembayaran:</span>
                    <span className="text-blue-600">Rp {calculatedCost.total.toLocaleString('id-ID')}</span>
                  </div>
                </div>
              </div>
            </div>
            
            {formData.selectedTraveler && (
              <div className="bg-gray-50 rounded-lg p-6">
                <h3 className="font-semibold mb-4">Informasi Traveler</h3>
                <div className="flex items-center gap-4">
                  {formData.selectedTraveler.photo_url ? (
                    <img 
                      src={formData.selectedTraveler.photo_url}
                      alt={formData.selectedTraveler.name}
                      className="w-14 h-14 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-full bg-gray-200 flex items-center justify-center">
                      <User className="w-7 h-7 text-gray-400" />
                    </div>
                  )}
                  <div>
                    <p className="font-semibold">{formData.selectedTraveler.name}</p>
                    <p className="text-sm">
  <a
    href={`https://www.google.com/maps/dir/${encodeURIComponent(formData.selectedTraveler.route.from_city)}/${encodeURIComponent(formData.selectedTraveler.route.to_city)}`}
    target="_blank"
    rel="noopener noreferrer"
    className="text-blue-600 hover:underline"
  >
    {formData.selectedTraveler.route.from_city} → {formData.selectedTraveler.route.to_city}
  </a>
</p>

                    <p className="text-sm text-gray-600">
                      {new Date(formData.selectedTraveler.route.travel_date).toLocaleDateString('id-ID')}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Informasi Mitra POS */}
{filteredPosPartners.length > 0 && (
  <div className="bg-gray-50 rounded-lg p-6 mt-6">
    <h3 className="font-semibold mb-4">Mitra POS Tujuan</h3>

    <div className="space-y-3">
      {filteredPosPartners.map((pos) => (
        <div
          key={pos.id}
          onClick={() =>
  setFormData((prev) => ({
    ...prev,
    selectedPosId: pos.id,
  }))
}
          className={`border rounded-lg p-4 cursor-pointer transition-all ${
            formData.selectedPosId === pos.id
              ? "border-blue-500 bg-blue-50"
              : "border-gray-200 hover:border-gray-300 bg-white"
          }`}
        >
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-gray-500 mt-1" />
            <div>
              <p className="font-semibold">{pos.name}</p>
              <a
  href={`https://www.google.com/maps/search/${encodeURIComponent(pos.address + ' ' + pos.city)}`}
  target="_blank"
  rel="noopener noreferrer"
  className="text-sm text-blue-600 hover:underline block"
>
  {pos.address}
</a>
              <p className="text-sm text-gray-500">{pos.city}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
)}
            
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <Shield className="w-5 h-5 text-blue-600 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-blue-900">Pembayaran Aman dengan Escrow</p>
                  <p className="text-sm text-blue-700 mt-1">
                    Rp {calculatedCost.escrowAmount.toLocaleString('id-ID')} akan ditahan dan dicairkan setelah barang berhasil diambil.
                  </p>
                </div>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <input
  type="checkbox"
  id="terms"
  className="mt-1"
  checked={isAgreed}
  onChange={(e) => setIsAgreed(e.target.checked)}
/>
              <label htmlFor="terms" className="text-sm text-gray-600">
                Saya menyetujui barang yang dibeli dapat berbeda sedikit dari gambar dan saya bertanggung jawab atasnya.
              </label>
            </div>
          </div>
        );
        
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-6">
          <Button variant="outline" onClick={() => navigate("/")}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Kembali
          </Button>
          {isRestored && (
            <div className="text-sm text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
              Form telah dipulihkan dari sesi sebelumnya
            </div>
          )}
        </div>

        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center">
                <Package className="w-7 h-7 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
                  Titip Beli Barang
                </h1>
                <p className="text-gray-500 mt-1">
                  Minta traveler membelikan barang khas dari kota tujuan untuk Anda
                </p>
              </div>
            </div>
          </motion.div>

          {/* Progress Indicator */}
          <div className="flex items-center justify-center mb-8">
            <div className="flex items-center w-full max-w-md">
              {[1, 2, 3].map((step) => (
                <React.Fragment key={step}>
                  <div className="flex flex-col items-center">
                    <motion.div
                      initial={{ scale: 0.8 }}
                      animate={{ scale: currentStep >= step ? 1 : 0.8 }}
                      className={`w-12 h-12 rounded-full flex items-center justify-center font-bold transition-all cursor-pointer ${
                        currentStep >= step 
                          ? 'bg-blue-600 text-white shadow-lg' 
                          : 'bg-gray-200 text-gray-600'
                      } ${canProceedToStep(step) ? 'hover:scale-110' : ''}`}
                      onClick={() => {
                        if (canProceedToStep(step)) {
                          setCurrentStep(step);
                        }
                      }}
                    >
                      {step}
                    </motion.div>
                    <span className={`text-xs mt-2 ${
                      currentStep >= step ? 'text-blue-600 font-medium' : 'text-gray-600'
                    }`}>
                      {step === 1 ? 'Detail' : step === 2 ? 'Pilih' : 'Bayar'}
                    </span>
                  </div>
                  {step < 3 && (
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: currentStep > step ? '100%' : '0%' }}
                      className="flex-1 h-1 bg-gray-200 relative mx-2"
                    >
                      <div 
                        className={`absolute top-0 left-0 h-full bg-blue-600 transition-all duration-500 ${
                          currentStep > step ? 'w-full' : 'w-0'
                        }`}
                      />
                    </motion.div>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>

          {/* Form Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-xl shadow-lg p-6 md:p-8"
          >
            <form onSubmit={handleSubmit}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={currentStep}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  {renderStep()}
                </motion.div>
              </AnimatePresence>

              {/* Navigation Buttons */}
              <div className="flex justify-between mt-8 pt-6 border-t">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={prevStep} 
                  disabled={currentStep === 1}
                  className="px-6"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Sebelumnya
                </Button>
                {currentStep < 3 ? (
                  <Button 
                    type="button" 
                    onClick={nextStep} 
                    className="bg-blue-600 text-white hover:bg-blue-700 px-6"
                    disabled={!canProceedToStep(currentStep + 1)}
                  >
                    Selanjutnya
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                ) : (
                  <Button 
                      type="submit" 
                      className="bg-blue-600 text-white hover:bg-blue-700 px-6" 
                      disabled={isSubmitting || !isAgreed}
                    >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                        Memproses...
                      </>
                    ) : (
                      "Lanjut ke Pembayaran"
                    )}
                  </Button>
                )}
              </div>
            </form>
          </motion.div>

          {/* Status Tracking */}
          {orderStatus !== 'idle' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-xl shadow-lg p-6 mt-8"
            >
              <h3 className="font-bold mb-4 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-blue-600" />
                Status Pesanan Anda
              </h3>
              <div className="space-y-3">
                <div
                  className={`flex items-center gap-3 p-4 rounded-lg border ${
                    orderStatus === 'PAID_ESCROW' ? 'border-blue-500 bg-blue-50' :
                    orderStatus === 'ITEM_RECEIVED_BY_TRAVELER' ? 'border-orange-500 bg-orange-50' :
                    orderStatus === 'ARRIVED_AT_POS' ? 'border-green-500 bg-green-50' :
                    orderStatus === 'COMPLETED' ? 'border-emerald-600 bg-emerald-50' :
                    'border-gray-300'
                  }`}
                >
                  <div className={`w-3 h-3 rounded-full animate-pulse ${
                    orderStatus === 'PAID_ESCROW' ? 'bg-blue-600' :
                    orderStatus === 'ITEM_RECEIVED_BY_TRAVELER' ? 'bg-orange-500' :
                    orderStatus === 'ARRIVED_AT_POS' ? 'bg-green-600' :
                    orderStatus === 'COMPLETED' ? 'bg-emerald-600' :
                    'bg-gray-500'
                  }`} />
                  <span className="font-medium">
                    {orderStatus === 'PAID_ESCROW' && 'Pembayaran Berhasil, Menunggu Traveler Membeli'}
                    {orderStatus === 'ITEM_RECEIVED_BY_TRAVELER' && 'Sedang Dibeli oleh Traveler'}
                    {orderStatus === 'ARRIVED_AT_POS' && 'Barang Tiba di Mitra POS, Siap Diambil'}
                    {orderStatus === 'COMPLETED' && 'Pesanan Selesai'}
                  </span>
                </div>
                {orderStatus === 'ARRIVED_AT_POS' && (
                  <Button onClick={() => setOrderStatus('COMPLETED')} className="ml-auto">
                    Konfirmasi Telah Diambil
                  </Button>
                )}
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TitipBeliPage;