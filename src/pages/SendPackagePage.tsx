import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/lib/supabaseClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Package, 
  User, 
  MapPin, 
  Calendar, 
  Clock, 
  Search, 
  ArrowLeft, 
  Star, 
  Upload, 
  Store 
} from "lucide-react";

type PosPartner = {
  id: string
  business_name: string
  address: string
  city?: string
  operating_hours?: string
  
}

type DistanceCategory = "within_city" | "intercity" | "long_distance";

// Define types for better type safety
interface Traveler {
  id: string;
  traveler_id: string;
  name: string;
  route_from: string;
  route_to: string;
  route: string;
  date: string;
  available: number;
  rating: number;
  trips: number;
  price: number;
  vehicle_type: string;

  photo?: string; // ✅ TAMBAH INI
}

interface FormData {
  senderName: string;
  senderPhone: string;
  fromCity: string;
  toCity: string;
  fromAddress: string;
  recipientName: string;
  recipientPhone: string;
  toAddress: string;
  category: string;
  customCategory: string;
  weight: number; 
size: "S" | "M" | "L" | "XL" | "XXL" | "";
  value: string;
  dimensions: {
    length: string;
    width: string;
    height: string;
  };
  description: string;
  item_photo?: string;
  notes: string;
  fragile: boolean;
  insurance: boolean;
  deliveryType: "standard" | "express";
  packaging: "regular" | "bubble" | "wooden";
  pickupDate: string;
  pickupTime: string;
  selectedTraveler: Traveler | null;
  selectedPos: PosPartner | null;
}

interface ShippingCost {
  basePrice: number;
  transportFee: number;
  travelerFee: number;
  posFee: number;
  platformFee: number;
  expressFee: number;
  fragileFee: number;
  serviceFee: number;
  subtotal: number;
  total: number;
  escrowAmount: number;
  travelerShare: number;
  posShare: number;
  platformShare: number;
}

const SIZE_CONFIG = {
  S: { max: 2, price: 15000, posFee: 5000 },
  M: { max: 5, price: 30000, posFee: 10000 },
  L: { max: 10, price: 50000, posFee: 15000 },
  XL: { max: 20, price: 70000, posFee: 20000 },
  XXL: { max: 50, price: 120000, posFee: 25000 },
};

const getVehicleMultiplier = (vehicle: string) => {
  switch (vehicle) {
    case "motor":
      return 1;
    case "car":
      return 1.3;
    case "van":
      return 1.6;
    case "truck":
      return 2;
    default:
      return 1;
  }
};

const SendPackagePage = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<FormData>({
    senderName: "",
    senderPhone: "",
    fromCity: "",
    toCity: "",
    fromAddress: "",
    recipientName: "",
    recipientPhone: "",
    toAddress: "",
    category: "",
    customCategory: "",
    weight: 0,
    size: "",
    value: "",
    dimensions: {
      length: "",
      width: "",
      height: ""
    },
    description: "",
    notes: "",
    fragile: false,
    insurance: false,
    deliveryType: "standard",
    packaging: "regular",
    pickupDate: "",
    pickupTime: "",
    selectedTraveler: null,
    selectedPos: null,
    item_photo: undefined 
  });

  const [posOptions, setPosOptions] = useState<PosPartner[]>([])
  const [userId, setUserId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [distanceKm, setDistanceKm] = useState(0);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
const [previewUrl, setPreviewUrl] = useState<string | null>(null);
const [shippingCost, setShippingCost] = useState<ShippingCost>({
  basePrice: 0,
  transportFee: 0, // ✅ FIX
  travelerFee: 0,
  posFee: 0,
  platformFee: 0,
  expressFee: 0,
  fragileFee: 0,

  serviceFee: 0, // ✅ FIX
  total: 0,
  escrowAmount: 0,
  subtotal: 0,

  travelerShare: 0,
  posShare: 0,
  platformShare: 0
});
  // Mock data for travelers
const [travelers, setTravelers] = useState<Traveler[]>([]);

useEffect(() => {
  const fetchPos = async () => {
    const { data, error } = await supabase
      .from("pos_partners")
      .select("*")

    if (error) {
      console.error(error)
      return
    }

    setPosOptions(data || [])
  }

  fetchPos()
}, [])


useEffect(() => {
  const fetchTravelers = async () => {
   const { data, error } = await supabase
    .from("traveler_routes")
    .select(`
      id,
      traveler_id,
      from_city,
      to_city,
      travel_date,
      price,
      available_kg,
      capacity_kg,
      vehicle_type,
      travelers!inner (
        id,
        rating,
        total_trips,
        profiles!inner (
        name
        )
      )
    `)
    .eq("status", "active");

    if (error) {
      console.error("Error fetch traveler:", error);
      return;
    }

   const mappedTravelers: Traveler[] = (data || []).map((route: any) => ({
  id: route.id,
  traveler_id: route.traveler_id,

  name: route.travelers?.profiles?.name || "Traveler",

  route_from: route.from_city,
  route_to: route.to_city,
  route: `${route.from_city} → ${route.to_city}`,

  date: route.travel_date,
  available: Number(route.available_kg) || 0,

  rating: route.travelers?.rating || 5,
  trips: route.travelers?.total_trips || 0,

  // ✅ TAMBAHAN WAJIB
  price: Number(route.price) || 0,
  vehicle_type: route.vehicle_type || "motor"
}));

    setTravelers(mappedTravelers);
  };

  fetchTravelers();
}, []);

  const steps = [
    "Informasi Pengirim",
    "Detail Barang",
    "Pilih Traveler",
    "Konfirmasi"
  ];

  // Save complete state to localStorage
  const saveStateToLocalStorage = () => {
  if (!userId) return;

  const stateToSave = {
    formData,
    currentStep,
    previewUrl
  };

  localStorage.setItem(
    `sendPackageState_${userId}`,
    JSON.stringify(stateToSave)
  );
};

const resetForm = () => {
  setFormData({
    senderName: "",
    senderPhone: "",
    fromCity: "",
    toCity: "",
    fromAddress: "",
    recipientName: "",
    recipientPhone: "",
    toAddress: "",
    category: "",
    customCategory: "",
    weight: 0,
    size: "", // ✅ FIX DI SINI
    value: "",
    dimensions: { length: "", width: "", height: "" },
    description: "",
    notes: "",
    fragile: false,
    insurance: false,
    deliveryType: "standard",
    packaging: "regular",
    pickupDate: "",
    pickupTime: "",
    selectedTraveler: null,
    selectedPos: null,
      item_photo: undefined
  });

  setCurrentStep(1);
};

  useEffect(() => {
  if (!userId) return;

  try {
    const savedState = localStorage.getItem(
      `sendPackageState_${userId}`
    );

    if (savedState) {
      const parsedState = JSON.parse(savedState);

      if (parsedState.formData) {
        setFormData(parsedState.formData);
      }

      if (parsedState.currentStep) {
        setCurrentStep(parsedState.currentStep);
      }
    } else {
      resetForm();
    }
  } catch (error) {
    console.error("Error loading saved state:", error);
    localStorage.removeItem(`sendPackageState_${userId}`);
    resetForm();
  }
}, [userId]);

  useEffect(() => {
  if (!userId) return;

  saveStateToLocalStorage();
}, [formData, currentStep, userId]);

const handleSizeChange = (size: keyof typeof SIZE_CONFIG) => {
  const config = SIZE_CONFIG[size];

  setFormData(prev => ({
    ...prev,
    size,
    weight: config.max,
  }));
};

  // Calculate shipping cost whenever relevant form data changes
 useEffect(() => {
  if (formData.weight && formData.fromCity && formData.toCity) {
    if (!formData.size) return;

    const config = SIZE_CONFIG[formData.size];

const basePrice = 0;
const posFee = config.posFee;

// ✅ PAKAI BERAT REAL
const weight = formData.weight;

// ✅ MODEL RAJA ONGKIR (kg pertama mahal)
let weightFee = 0;
if (weight <= 1) {
  weightFee = 8000;
} else {
  weightFee = 8000 + (weight - 1) * 3000;
}

// ✅ SIMULASI JARAK LEBIH REALISTIS
const category = getDistanceCategory(formData.fromCity, formData.toCity);

let distanceMultiplier = 1;
if (category === "within_city") distanceMultiplier = 1;
if (category === "intercity") distanceMultiplier = 1.5;
if (category === "long_distance") distanceMultiplier = 2.5;

    const travelerFee = formData.selectedTraveler?.price || 0;
    const expressFee = formData.deliveryType === "express" ? 10000 : 0;
    const fragileFee = formData.fragile ? 5000 : 0; 

    let packagingFee = 0;
    if (formData.packaging === "bubble") packagingFee = 5000;
    if (formData.packaging === "wooden") packagingFee = 15000;

    const itemValue = Number(formData.value) || 0;
    const insuranceFee = formData.insurance ? itemValue * 0.01 : 0;
  const transportFee = Math.round(weightFee * distanceMultiplier);

// ✅ semua selain ongkir = service
const operationalFee =
  travelerFee +
  posFee +
  packagingFee +
  expressFee +
  fragileFee +
  insuranceFee;

const platformFee = 0; // misal 10%

const subtotal = transportFee + operationalFee;
const total = subtotal + platformFee;

const platformShare = platformFee;
const travelerShare = travelerFee;
const posShare = posFee;


setShippingCost({
  basePrice,
  transportFee,
  travelerFee,
  posFee,
  platformFee,
  expressFee,
  fragileFee,
  serviceFee: operationalFee,
  subtotal,
  total,
  escrowAmount: total,

  travelerShare,
  posShare,
  platformShare
});
  }
}, [
  formData.size,
  formData.weight,
  formData.fromCity,
  formData.toCity,
  formData.deliveryType,
  formData.packaging,
  formData.fragile,
  formData.insurance,
  formData.value,
  formData.selectedTraveler
]); 

useEffect(() => {
  const getUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();

    if (user) {
      setUserId(user.id);
    } else {
      setUserId(null);
    }
  };

  getUser();
}, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    if (name.startsWith("dimensions.")) {
      const dimensionField = name.split(".")[1];
      setFormData(prev => ({
        ...prev,
        dimensions: {
          ...prev.dimensions,
          [dimensionField]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

const getDistanceCategory = (from: string, to: string): DistanceCategory => {
  const sameCity = from.toLowerCase().trim() === to.toLowerCase().trim();

  const jawaCities = [
    "jakarta", "bandung", "yogyakarta", "solo", "surabaya", "malang"
  ];

  const sameIsland =
    jawaCities.includes(from.toLowerCase()) &&
    jawaCities.includes(to.toLowerCase());

  if (sameCity) return "within_city";
  if (sameIsland) return "intercity";
  return "long_distance";
};

  const handleCheckboxChange = (name: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      [name]: checked
    }));
  };

  const nextStep = () => {
    if (currentStep === 1) {
      if (!formData.senderName || !formData.senderPhone || !formData.fromCity || 
          !formData.toCity || !formData.fromAddress || !formData.recipientName || 
          !formData.recipientPhone || !formData.toAddress) {
        alert("Mohon lengkapi semua field yang wajib diisi");
        return;
      }
    } else if (currentStep === 2) {
      if (!formData.category || !formData.size || !formData.description || 
          !formData.pickupDate || !formData.pickupTime) {
        alert("Mohon lengkapi semua field yang wajib diisi");
        return;
      }
      if (formData.category === "lainnya" && !formData.customCategory) {
        alert("Mohon isi kategori barang kustom");
        return;
      }
    } else if (currentStep === 3) {
      if (!formData.selectedTraveler || !formData.selectedPos) {
        alert("Mohon pilih traveler dan mitra pos");
        return;
      }
    }
    
    if (currentStep < 4) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setIsSubmitting(true);

  
  try {
    // ✅ AMBIL USER
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError) throw userError;
    if (!user) throw new Error("User tidak ditemukan");

    // ✅ UPLOAD FOTO
    let photoUrl: string | null = null;

    if (selectedFile) {
  const fileExt = selectedFile.name.split(".").pop();
  const fileName = `${user.id}-${Date.now()}.${fileExt}`;

  const { error: uploadError } = await supabase.storage
    .from("package-images")
    .upload(`uploads/${fileName}`, selectedFile);

  if (uploadError) throw uploadError;

  const { data } = supabase.storage
    .from("package-images")
    .getPublicUrl(`uploads/${fileName}`);

  photoUrl = data.publicUrl;

  // ✅ TAMBAH INI
 setFormData(prev => ({
  ...prev,
  item_photo: photoUrl ?? undefined
}));

  setPreviewUrl(photoUrl); // biar persistent
}

    // ✅ VALIDASI
    const weight = formData.weight;
    if (isNaN(weight) || weight <= 0) {
      throw new Error("Berat tidak valid");
    }

    if (!formData.selectedTraveler) {
      throw new Error("Traveler belum dipilih");
    }

    if (!formData.selectedPos) {
      throw new Error("POS belum dipilih");
    }

    // ✅ PREP DATA
    const pickupTimestamp =
  formData.pickupDate && formData.pickupTime
    ? new Date(`${formData.pickupDate}T${formData.pickupTime}:00`).toISOString()
    : null;

    const itemName =
      formData.category === "lainnya"
        ? formData.customCategory
        : formData.description || formData.category;

    const totalJasa = Number(shippingCost.total) || 0;

    const params = {
  p_customer_id: user.id,
  p_traveler_id: formData.selectedTraveler.traveler_id,
  p_route_id: formData.selectedTraveler.id,
  p_pos_partner_id: formData.selectedPos.id,

  p_sender_name: formData.senderName,
  p_sender_phone: formData.senderPhone,
  p_sender_address: formData.fromAddress,

  p_recipient_name: formData.recipientName,
  p_recipient_phone: formData.recipientPhone,

  p_from_city: formData.fromCity,
  p_to_city: formData.toCity,

  p_delivery_address: formData.toAddress,
  p_to_address: formData.toAddress,

  p_category:
    formData.category === "lainnya"
      ? formData.customCategory
      : formData.category,

  p_item_name: itemName,
  p_item_description: formData.description || itemName,
  p_item_photo: photoUrl,

  p_weight: weight,
  p_fragile: formData.fragile,
  p_packaging: formData.packaging,

  p_pickup_date: formData.pickupDate,
  p_pickup_time: pickupTimestamp,

  p_service_type: "kirim-barang",

  p_total_amount: shippingCost.total,
  p_base_price: shippingCost.basePrice,

  // ✅ TAMBAHAN WAJIB
  p_jasa_total: totalJasa,
  p_platform_fee: shippingCost.platformFee,
  p_grand_total: shippingCost.total,

  p_escrow_amount: shippingCost.escrowAmount
};

    const { data, error } = await supabase.rpc(
  "create_order_with_capacity",
  params
);

console.log("RPC ERROR FULL:", error);

    if (error) throw error;

    const orderId = data;

    await supabase.from("record_activity").insert({
      user_id: user.id,
      order_id: orderId,
      activity_type: "create_order",
      description: `Order dari ${formData.fromCity} ke ${formData.toCity}`,
      status: "pending",
      created_at: new Date().toISOString()
    });

    localStorage.removeItem(`sendPackageState_${user.id}`);

    navigate(`/payment?order_id=${orderId}`);

  } catch (err: any) {
    console.error(err);
    alert(err.message || "Terjadi kesalahan");
  } finally {
    setIsSubmitting(false);
  }
};

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 pt-16">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
              <Package className="w-8 h-8 text-primary" />
              Kirim Barang
            </h1>
            <p className="text-muted-foreground">Isi formulir di bawah untuk mengirim barang melalui traveler</p>
          </div>

          {/* Progress Steps */}
          <div className="flex justify-between mb-8 relative">
            <div className="absolute top-5 left-0 right-0 h-0.5 bg-muted z-0"></div>
            <div 
              className="absolute top-5 left-0 h-0.5 bg-primary z-0 transition-all duration-300" 
              style={{ width: `${((currentStep - 1) / 3) * 100}%` }}
            ></div>
            {steps.map((step, index) => (
              <div key={index} className="flex flex-col items-center relative z-10">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all ${
                  currentStep > index + 1 
                    ? 'bg-primary text-white' 
                    : currentStep === index + 1 
                      ? 'bg-primary text-white ring-4 ring-primary/20' 
                      : 'bg-muted text-muted-foreground'
                }`}>
                  {currentStep > index + 1 ? '✓' : index + 1}
                </div>
                <span className={`text-xs mt-2 hidden sm:block ${
                  currentStep >= index + 1 ? 'text-foreground font-medium' : 'text-muted-foreground'
                }`}>
                  {step}
                </span>
              </div>
            ))}
          </div>

          {/* Form Content */}
          <div className="bg-background/80 backdrop-blur-sm rounded-xl shadow-xl border border-border/50 overflow-hidden">
            <form onSubmit={handleSubmit} className="p-6">
              {currentStep === 1 && (
                <div className="space-y-6">
                  <h3 className="text-xl font-bold flex items-center gap-2">
                    <User className="w-6 h-6 text-primary" />
                    Informasi Pengirim
                  </h3>
                  
                  {/* Bagian 1: Data Pengirim */}
                  <div className="space-y-4">
                    <h4 className="font-semibold text-sm flex items-center gap-2">
                      <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center text-xs font-bold text-primary">1</div>
                      Data Pengirim
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="flex flex-col space-y-2">
                        <label className="text-sm font-medium text-foreground">Nama Pengirim *</label>
                        <input
                          type="text"
                          name="senderName"
                          value={formData.senderName}
                          onChange={handleInputChange}
                          className="w-full p-3 border border-input rounded-lg bg-background focus:ring-2 focus:ring-primary/20"
                          placeholder="Nama lengkap pengirim"
                          required
                        />
                      </div>
                      <div className="flex flex-col space-y-2">
                        <label className="text-sm font-medium text-foreground">Nomor Telepon *</label>
                        <input
  type="tel"
  name="senderPhone"
  value={formData.senderPhone}
  onChange={(e) => {
    const value = e.target.value.replace(/\D/g, ""); // hanya angka
    setFormData(prev => ({
      ...prev,
      senderPhone: value
    }));
  }}
  className="w-full p-3 border border-input rounded-lg bg-background focus:ring-2 focus:ring-primary/20"
  placeholder="08xxxxxxxxxx"
  required
  maxLength={15}
  inputMode="numeric"
/>
                        <p className="text-xs text-muted-foreground">Minimal 10 digit angka</p>
                      </div>
                    </div>
                  </div>

                  {/* Bagian 2: Rute Pengiriman */}
                  <div className="space-y-4">
                    <h4 className="font-semibold text-sm flex items-center gap-2">
                      <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center text-xs font-bold text-primary">2</div>
                      Rute Pengiriman
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="flex flex-col space-y-2">
                        <label className="text-sm font-medium text-foreground">Kota Asal *</label>
                        <input
                          type="text"
                          name="fromCity"
                          value={formData.fromCity}
                          onChange={handleInputChange}
                          className="w-full p-3 border border-input rounded-lg bg-background focus:ring-2 focus:ring-primary/20"
                          placeholder="Contoh: Surabaya"
                          required
                        />
                      </div>
                      <div className="flex flex-col space-y-2">
                        <label className="text-sm font-medium text-foreground">Kota Tujuan *</label>
                        <input
                          type="text"
                          name="toCity"
                          value={formData.toCity}
                          onChange={handleInputChange}
                          className="w-full p-3 border border-input rounded-lg bg-background focus:ring-2 focus:ring-primary/20"
                          placeholder="Contoh: Jakarta"
                          required
                        />
                      </div>
                    </div>
                  </div>

                  {/* Bagian 3: Alamat Pengiriman */}
                  <div className="space-y-4">
                    <h4 className="font-semibold text-sm flex items-center gap-2">
                      <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center text-xs font-bold text-primary">3</div>
                      Alamat Pengiriman
                    </h4>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-foreground">Alamat Lengkap *</label>
                      <textarea 
                        name="fromAddress" 
                        value={formData.fromAddress} 
                        onChange={handleInputChange} 
                        rows={3} 
                        className="w-full p-3 border border-input rounded-lg bg-background focus:ring-2 focus:ring-primary/20" 
                        placeholder="Alamat lengkap di mana barang akan dijemput oleh traveler" 
                        required 
                      />
                    </div>
                  </div>

                  {/* Bagian 4: Informasi Penerima */}
                  <div className="space-y-4">
                    <h4 className="font-semibold text-sm flex items-center gap-2">
                      <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center text-xs font-bold text-primary">4</div>
                      Informasi Penerima
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="flex flex-col space-y-2">
                        <label className="text-sm font-medium text-foreground">Nama Penerima *</label>
                        <input
                          type="text"
                          name="recipientName"
                          value={formData.recipientName}
                          onChange={handleInputChange}
                          className="w-full p-3 border border-input rounded-lg bg-background focus:ring-2 focus:ring-primary/20"
                          placeholder="Nama lengkap penerima barang"
                          required
                        />
                      </div>
                      <div className="flex flex-col space-y-2">
                        <label className="text-sm font-medium text-foreground">Nomor Telepon Penerima *</label>
                        <input
  type="tel"
  name="recipientPhone"
  value={formData.recipientPhone}
  onChange={(e) => {
    const value = e.target.value.replace(/\D/g, ""); // hanya angka
    setFormData(prev => ({
      ...prev,
      recipientPhone: value
    }));
  }}
  className="w-full p-3 border border-input rounded-lg bg-background focus:ring-2 focus:ring-primary/20"
  placeholder="08xxxxxxxxxx"
  required
  maxLength={15}
  inputMode="numeric"
/>
                        <p className="text-xs text-muted-foreground">Minimal 10 digit angka</p>
                      </div>
                    </div>
                  </div>

                  {/* Bagian 5: Alamat Tujuan */}
                  <div className="space-y-4">
                    <h4 className="font-semibold text-sm flex items-center gap-2">
                      <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center text-xs font-bold text-primary">5</div>
                      Alamat Tujuan
                    </h4>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-foreground">Alamat Lengkap Tujuan *</label>
                      <textarea 
                        name="toAddress" 
                        value={formData.toAddress} 
                        onChange={handleInputChange} 
                        rows={3} 
                        className="w-full p-3 border border-input rounded-lg bg-background focus:ring-2 focus:ring-primary/20" 
                        placeholder="Alamat lengkap tujuan pengiriman barang" 
                        required 
                      />
                    </div>
                  </div>
                </div>
              )}

              {currentStep === 2 && (
                <div className="space-y-6">
                  <h3 className="text-xl font-bold flex items-center gap-2">
                    <Package className="w-6 h-6 text-primary" />
                    Detail Barang
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex flex-col space-y-2">
                      <label className="text-sm font-medium text-foreground">
                        Kategori Barang *
                      </label>

                      <select
                        name="category"
                        value={formData.category}
                        onChange={handleInputChange}
                        className="w-full p-3 border border-input rounded-lg bg-background focus:ring-2 focus:ring-primary/20"
                        required
                      >
                        <option value="">Pilih Kategori</option>
                        <option value="elektronik">Elektronik</option>
                        <option value="dokumen">Dokumen</option>
                        <option value="pakaian">Pakaian</option>
                        <option value="makanan">Makanan</option>
                        <option value="lainnya">Lainnya</option>
                      </select>

                      {/* Input muncul jika pilih lainnya */}
                      {formData.category === "lainnya" && (
                        <input
                          type="text"
                          name="customCategory"
                          value={formData.customCategory}
                          onChange={handleInputChange}
                          className="w-full p-3 border border-input rounded-lg bg-background focus:ring-2 focus:ring-primary/20"
                          placeholder="Tulis kategori barang (contoh: kosmetik, alat olahraga)"
                          required
                        />
                      )}
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex flex-col space-y-2">
  <label className="text-sm font-medium text-foreground">
    Pilih Ukuran Barang *
  </label>

  <div className="grid grid-cols-5 gap-2">
    {Object.entries(SIZE_CONFIG).map(([key, config]) => (
      <button
        type="button"
        key={key}
        onClick={() => handleSizeChange(key as keyof typeof SIZE_CONFIG)}
        className={`p-3 rounded-lg border text-sm font-semibold transition-all
          ${
            formData.size === key
              ? "bg-primary text-white border-primary"
              : "bg-background hover:border-primary"
          }`}
      >
        {key}
      </button>
    ))}
  </div>

  {formData.size && (
    <p className="text-xs text-muted-foreground">
      Maksimal berat:{" "}
      <strong>{SIZE_CONFIG[formData.size].max} kg</strong>
    </p>
  )}
</div>
                    <div className="flex flex-col space-y-2">
                      <label className="text-sm font-medium text-foreground">Nilai Barang (opsional)</label>
                      <input 
                        type="number" 
                        name="value" 
                        value={formData.value} 
                        onChange={handleInputChange} 
                        className="w-full p-3 border border-input rounded-lg bg-background focus:ring-2 focus:ring-primary/20" 
                        placeholder="Untuk asuransi" 
                        min="0"
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <h4 className="font-semibold text-sm">Dimensi Barang (cm)</h4>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="flex flex-col space-y-2">
                        <label className="text-sm font-medium text-foreground">Panjang</label>
                        <input 
                          type="number" 
                          name="dimensions.length" 
                          value={formData.dimensions.length} 
                          onChange={handleInputChange} 
                          className="w-full p-3 border border-input rounded-lg bg-background focus:ring-2 focus:ring-primary/20" 
                          placeholder="P" 
                          min="0"
                        />
                      </div>
                      <div className="flex flex-col space-y-2">
                        <label className="text-sm font-medium text-foreground">Lebar</label>
                        <input 
                          type="number" 
                          name="dimensions.width" 
                          value={formData.dimensions.width} 
                          onChange={handleInputChange} 
                          className="w-full p-3 border border-input rounded-lg bg-background focus:ring-2 focus:ring-primary/20" 
                          placeholder="L" 
                          min="0"
                        />
                      </div>
                      <div className="flex flex-col space-y-2">
                        <label className="text-sm font-medium text-foreground">Tinggi</label>
                        <input 
                          type="number" 
                          name="dimensions.height" 
                          value={formData.dimensions.height} 
                          onChange={handleInputChange} 
                          className="w-full p-3 border border-input rounded-lg bg-background focus:ring-2 focus:ring-primary/20" 
                          placeholder="T" 
                          min="0"
                        />
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex flex-col space-y-2">
                    <label className="text-sm font-medium text-foreground">Deskripsi Barang *</label>
                    <textarea 
                      name="description" 
                      value={formData.description} 
                      onChange={handleInputChange} 
                      rows={3} 
                      className="w-full p-3 border border-input rounded-lg bg-background focus:ring-2 focus:ring-primary/20" 
                      placeholder="Jelaskan barang Anda (ukuran, warna, jenis, dll.)" 
                      required 
                    />
                  </div>
                  
                  <div className="flex flex-col space-y-2">
                    <label className="text-sm font-medium text-foreground">Catatan Tambahan</label>
                    <textarea 
                      name="notes" 
                      value={formData.notes} 
                      onChange={handleInputChange} 
                      rows={2} 
                      className="w-full p-3 border border-input rounded-lg bg-background focus:ring-2 focus:ring-primary/20" 
                      placeholder="Instruksi khusus atau catatan lainnya" 
                    />
                  </div>
                  
                  <div className="flex flex-col space-y-2">
  <label className="text-sm font-medium text-foreground">
    Foto Barang (Opsional)
  </label>

  <input
    type="file"
    accept="image/*"
    onChange={(e) => {
      const file = e.target.files?.[0];
      if (!file) return;

      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }}
    className="block w-full text-sm text-muted-foreground
      file:mr-4 file:py-2 file:px-4
      file:rounded-lg file:border-0
      file:text-sm file:font-semibold
      file:bg-primary file:text-white
      hover:file:bg-primary/90"
  />

  {previewUrl && (
    <img
      src={previewUrl}
      alt="Preview"
      className="w-32 h-32 object-cover rounded-lg border"
    />
  )}
</div>
                  
                  <div className="space-y-4">
                    <h4 className="font-semibold text-sm">Opsi Tambahan</h4>
                    
                    <div className="space-y-3">
                      <div className="flex items-center space-x-2">
                        <Checkbox 
                          id="fragile" 
                          checked={formData.fragile} 
                          onCheckedChange={(checked) => handleCheckboxChange('fragile', checked as boolean)}
                        />
                        <label htmlFor="fragile" className="text-sm">Barang Pecah Belah (+Rp 5.000)</label>
                      </div>
                    </div>
                    <div className="flex flex-col space-y-2">
                      <label className="text-sm font-medium text-foreground">Jenis Pengiriman *</label>
                      <RadioGroup 
                        value={formData.deliveryType} 
                        onValueChange={(value) => setFormData(prev => ({ ...prev, deliveryType: value as 'standard' | 'express' }))}
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="standard" id="standard" />
                          <label htmlFor="standard" className="text-sm">Standar (3-5 hari)</label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="express" id="express" />
                          <label htmlFor="express" className="text-sm">Express (1-2 hari, +Rp 10.000)</label>
                        </div>
                      </RadioGroup>
                    </div>
                    <div className="flex flex-col space-y-2">
                      <label className="text-sm font-medium text-foreground">Jenis Kemasan *</label>
                      <RadioGroup 
                        value={formData.packaging} 
                        onValueChange={(value) => setFormData(prev => ({ ...prev, packaging: value as 'regular' | 'bubble' | 'wooden' }))}
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="regular" id="regular" />
                          <label htmlFor="regular" className="text-sm">Reguler</label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="bubble" id="bubble" />
                          <label htmlFor="bubble" className="text-sm">Bubble Wrap (+Rp 5.000)</label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="wooden" id="wooden" />
                          <label htmlFor="wooden" className="text-sm">Kotak Kayu (+Rp 15.000)</label>
                        </div>
                      </RadioGroup>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex flex-col space-y-2">
                      <label className="text-sm font-medium text-foreground">Tanggal Pengambilan *</label>
                      <input 
                        type="date" 
                        name="pickupDate" 
                        value={formData.pickupDate} 
                        onChange={handleInputChange} 
                        className="w-full p-3 border border-input rounded-lg bg-background focus:ring-2 focus:ring-primary/20" 
                        required 
                        min={new Date().toISOString().split('T')[0]}
                      />
                    </div>
                    <div className="flex flex-col space-y-2">
                      <label className="text-sm font-medium text-foreground">Waktu Pengambilan *</label>
                      <input 
                        type="time" 
                        name="pickupTime" 
                        value={formData.pickupTime} 
                        onChange={handleInputChange} 
                        className="w-full p-3 border border-input rounded-lg bg-background focus:ring-2 focus:ring-primary/20" 
                        required 
                      />
                    </div>
                  </div>
                  
                  {/* Preview Biaya */}
                  {shippingCost.total > 0 && (
                    <div className="bg-muted/30 p-4 rounded-lg mt-6">
                      <h4 className="font-semibold mb-2">Estimasi Biaya:</h4>
                      <div className="space-y-2 text-sm">
  
  {/* ONLY SERVICE FEE */}

  {/* TOTAL ONLY */}
  <div className="flex justify-between text-lg font-bold border-t pt-2">
    <span>Total Estimasi</span>
    <span className="text-primary">
      Rp {shippingCost.total.toLocaleString("id-ID")}
    </span>
  </div>

</div>
                    </div>
                  )}
                </div>
              )}
              {currentStep === 3 && (
                <div className="space-y-6">
                  <h3 className="text-xl font-bold flex items-center gap-2">
                    <Search className="w-6 h-6 text-primary" />
                    Pilih Traveler & Mitra Pos
                  </h3>

                  {/* Filter berdasarkan rute */}
                  <div className="text-sm font-medium space-y-2">
  <p>
    Rute yang dicari: 
    <span className="text-primary">
      {formData.fromCity} → {formData.toCity}
    </span>
  </p>
  {formData.fromCity && formData.toCity && (
    <a
      href={`https://www.google.com/maps/dir/${encodeURIComponent(formData.fromAddress)}/${encodeURIComponent(formData.toAddress)}`}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 text-blue-600 hover:underline"
    >
      <MapPin className="w-4 h-4" />
      Lihat Rute di Google Maps
    </a>
  )}
</div>

                  {/* Pemilihan Traveler */}
                  <div>
                    <h4 className="font-semibold mb-3">Pilih Traveler</h4>
                    <div className="grid md:grid-cols-2 gap-4">
                      {travelers
                        .filter((traveler) => {
                          if (!formData.fromCity || !formData.toCity) return true;

                          const weight = formData.weight;
if (isNaN(weight)) return false;

                          return (
                            traveler.route_from.toLowerCase().trim() ===
                              formData.fromCity.toLowerCase().trim() &&
                            traveler.route_to.toLowerCase().trim() ===
                              formData.toCity.toLowerCase().trim() &&
                            traveler.available >= weight
                          );
                        })
                        .map((traveler) => (
                          <div
                            key={traveler.id}
                            className={`card-elevated p-4 cursor-pointer border-2 transition-all ${
                              formData.selectedTraveler?.id === traveler.id
                                ? "border-primary"
                                : "border-transparent hover:border-primary/50"
                            }`}
                            onClick={() =>
                              setFormData(prev => ({ ...prev, selectedTraveler: traveler }))
                            }
                          >
                            <div className="flex items-center gap-3 mb-2">
                              <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden">
                                {traveler.photo ? (
                                  <img
                                    src={traveler.photo}
                                    alt={traveler.name}
                                    className="w-12 h-12 rounded-full object-cover"
                                  />
                                ) : (
                                  <User className="w-6 h-6 text-gray-500" />
                                )}
                              </div>
                              <div>
                                <h4 className="font-semibold">{traveler.name}</h4>
                                <div className="flex items-center gap-1 text-sm">
                                  <Star className="w-4 h-4 fill-accent text-accent" />
                                  <span>{traveler.rating}</span>
                                  <span className="text-muted-foreground">
                                    ({traveler.trips} trip)
                                  </span>
                                </div>
                              </div>
                            </div>

                            <p className="text-sm text-muted-foreground mb-2">{traveler.route}</p>

                            <div className="flex justify-between items-center text-sm">
                              <span className="flex items-center gap-1">
                                <Calendar className="w-4 h-4" />
                                {traveler.date}
                              </span>
                              <span className="font-medium">Sisa {traveler.available} kg</span>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>

                  {/* Pemilihan Mitra Pos */}
                  <div>
                    <h4 className="font-semibold mb-3">Pilih Mitra Pos</h4>
                    <div className="grid md:grid-cols-2 gap-4">
                    {posOptions
                      .filter((pos: PosPartner) =>
  (pos.city || "")
    .toLowerCase()
    .includes((formData.toCity || "").toLowerCase())
)
                      .map((pos: PosPartner) => (
                          <div
                            key={pos.id}
                            className={`card-elevated p-4 cursor-pointer border-2 transition-all ${
                              formData.selectedPos?.id === pos.id ? 'border-primary' : 'border-transparent hover:border-primary/50'
                            }`}
                            onClick={() => setFormData({ ...formData, selectedPos: pos })}
                          >
                            <div className="flex items-center gap-3 mb-2">
                              <Store className="w-8 h-8 text-primary" />
                              <div>
                                <h4 className="font-semibold">{pos.business_name}</h4>
                                <a
                                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(pos.address)}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex items-center gap-1 text-sm text-blue-600 hover:underline"
                                  onClick={(e) => e.stopPropagation()} // ⛔ supaya gak ikut ke-select card
                                >
                                  <MapPin className="w-4 h-4" />
                                  <span>{pos.address}</span>
                                </a>
                              </div>
                            </div>
                            <div className="flex justify-between items-center text-sm">
                              <span className="flex items-center gap-1">
                                <Clock className="w-4 h-4" />
                                {pos.operating_hours}
                              </span>
                              <span className="font-medium">Rating: 5.0</span>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                </div>
              )}
              {currentStep === 4 && (
                <div className="space-y-6">
                  <h3 className="text-xl font-bold flex items-center gap-2">
                    <Package className="w-6 h-6 text-primary" />
                    Konfirmasi Pengiriman
                  </h3>
                  
                  <div className="bg-muted/30 p-4 rounded-lg space-y-2 text-sm">
                    <p><span className="font-medium">Dari:</span> {formData.fromCity}</p>
                    <p><span className="font-medium">Ke:</span> {formData.toCity}</p>
                    <p><span className="font-medium">Kategori:</span> {formData.category === "lainnya" ? formData.customCategory : formData.category}</p>
                    <p><span className="font-medium">Berat:</span> {formData.weight} kg</p>
                    <p><span className="font-medium">Deskripsi:</span> {formData.description}</p>
                    <p><span className="font-medium">Traveler:</span> {formData.selectedTraveler?.name || 'Belum dipilih'}</p>
                    <p><span className="font-medium">Mitra Pos:</span> {formData.selectedPos?.business_name || 'Belum dipilih'}</p>
                    <p><span className="font-medium">Tanggal Pengambilan:</span> {formData.pickupDate} {formData.pickupTime}</p>
                    <p><span className="font-medium">Jenis Pengiriman:</span> {formData.deliveryType === "express" ? "Express" : "Standar"}</p>
              
                  </div>
                  
                  <div className="border-t pt-4 space-y-2">
                    
                    <div className="border-t pt-4 space-y-2 text-sm">

  <div className="flex justify-between">
  <span>Ongkos Kirim</span>
  <span>Rp {shippingCost.transportFee.toLocaleString('id-ID')}</span>
</div>

<div className="flex justify-between">
  <span>Biaya Layanan</span>
  <span>Rp {shippingCost.serviceFee.toLocaleString('id-ID')}</span>
</div>

<div className="flex justify-between border-t pt-2 font-medium">
  <span>Subtotal</span>
  <span>Rp {shippingCost.subtotal.toLocaleString('id-ID')}</span>
</div>

<div className="flex justify-between text-lg font-bold border-t pt-2">
  <span>Total Pembayaran</span>
  <span className="text-primary">
    Rp {shippingCost.total.toLocaleString('id-ID')}
  </span>
</div>
</div>
                    <div className="bg-blue-50 p-3 rounded-lg text-xs text-blue-800">
                      <strong>Informasi Escrow:</strong> Dana (Rp {shippingCost.escrowAmount.toLocaleString('id-ID')}) akan ditahan dan dicairkan setelah barang berhasil diambil di mitra pos.
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-2">
                    <Checkbox 
                      id="terms" 
                      checked={termsAccepted}
                      onCheckedChange={(checked) => setTermsAccepted(checked as boolean)}
                    />
                    <label htmlFor="terms" className="text-sm text-muted-foreground">
                      Saya menyetujui syarat dan ketentuan pengiriman barang dan bertanggung jawab atas barang yang dikirim.
                    </label>
                  </div>
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="flex justify-between mt-8">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={prevStep} 
                  disabled={currentStep === 1}
                  className="flex items-center gap-2"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Sebelumnya
                </Button>
                {currentStep < 4 ? (
                  <Button 
                    type="button" 
                    onClick={nextStep} 
                    className="btn-gradient border-0 flex items-center gap-2"
                  >
                    Selanjutnya
                    <ArrowLeft className="w-4 h-4 rotate-180" />
                  </Button>
                ) : (
                  <Button 
                    type="submit" 
                    className="btn-gradient border-0 flex items-center gap-2" 
                    disabled={isSubmitting || !termsAccepted}
                  >
                    {isSubmitting ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        Memproses...
                      </>
                    ) : (
                      <>
                        Lanjut ke Pembayaran
                        <ArrowLeft className="w-4 h-4 rotate-180" />
                      </>
                    )}
                  </Button>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SendPackagePage;