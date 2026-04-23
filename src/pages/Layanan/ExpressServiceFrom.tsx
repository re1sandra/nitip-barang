import React, { useState } from 'react';
import { ArrowLeft, Package, MapPin, User, Phone, Calculator, CheckCircle, AlertCircle } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

// Define TypeScript interfaces
interface FormData {
  senderName: string;
  senderPhone: string;
  senderAddress: string;
  receiverName: string;
  receiverPhone: string;
  receiverAddress: string;
  packageType: string;
  weight: string;
  dimensions: string;
  destination: string;
  specialInstructions: string;
  insurance: boolean;
}

interface FormErrors {
  [key: string]: string;
}

interface PricingItem {
  destination: string;
  basePrice: number;
}

const ExpressServiceForm = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<FormData>({
    senderName: '',
    senderPhone: '',
    senderAddress: '',
    receiverName: '',
    receiverPhone: '',
    receiverAddress: '',
    packageType: '',
    weight: '',
    dimensions: '',
    destination: '',
    specialInstructions: '',
    insurance: false
  });
  
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  
  const pricing: PricingItem[] = [
    { destination: 'Jakarta - Surabaya', basePrice: 150000 },
    { destination: 'Jakarta - Medan', basePrice: 200000 },
    { destination: 'Jakarta - Bali', basePrice: 175000 },
    { destination: 'Jakarta - Bandung', basePrice: 100000 },
    { destination: 'Jakarta - Yogyakarta', basePrice: 125000 }
  ];
  
  const packageTypes = [
    'Elektronik',
    'Dokumen',
    'Pakaian',
    'Makanan',
    'Kosmetik',
    'Lainnya'
  ];
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };
  
  const calculatePrice = (): number => {
    const selectedDestination = pricing.find(p => p.destination === formData.destination);
    if (!selectedDestination || !formData.weight) return 0;
    
    const basePrice = selectedDestination.basePrice;
    const weight = parseFloat(formData.weight);
    const weightPrice = weight > 5 ? basePrice + ((weight - 5) * 20000) : basePrice;
    const insurancePrice = formData.insurance ? weightPrice * 0.05 : 0;
    
    return weightPrice + insurancePrice;
  };
  
  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};
    
    if (!formData.senderName.trim()) newErrors.senderName = 'Nama pengirim wajib diisi';
    if (!formData.senderPhone.trim()) newErrors.senderPhone = 'Telepon pengirim wajib diisi';
    if (!formData.senderAddress.trim()) newErrors.senderAddress = 'Alamat pengirim wajib diisi';
    
    if (!formData.receiverName.trim()) newErrors.receiverName = 'Nama penerima wajib diisi';
    if (!formData.receiverPhone.trim()) newErrors.receiverPhone = 'Telepon penerima wajib diisi';
    if (!formData.receiverAddress.trim()) newErrors.receiverAddress = 'Alamat penerima wajib diisi';
    
    if (!formData.packageType) newErrors.packageType = 'Jenis paket wajib dipilih';
    if (!formData.weight) newErrors.weight = 'Berat paket wajib diisi';
    if (!formData.destination) newErrors.destination = 'Tujuan pengiriman wajib dipilih';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsSubmitting(true);
    
    // Simulate API call
    setTimeout(() => {
      setIsSubmitting(false);
      setShowSuccess(true);
      
      // Reset form after showing success message
      setTimeout(() => {
        setShowSuccess(false);
        navigate('/express-service');
      }, 3000);
    }, 2000);
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-primary/10 rounded-full blur-3xl"></div>
      </div>

      <div className="container-custom section-padding relative z-10">
        <div className="max-w-4xl mx-auto">
          {/* Header Section */}
          <div className="mb-8">
            <Link 
              to="/express-service" 
              className="inline-flex items-center gap-2 text-foreground/70 hover:text-foreground mb-6 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Kembali ke Express Service
            </Link>
            
            <div className="flex items-center gap-4 mb-6">
              <div className="relative">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shadow-lg shadow-primary/25">
                  <Package className="w-8 h-8 text-primary-foreground" />
                </div>
                <div className="absolute -inset-1 bg-gradient-to-r from-primary/20 to-primary/10 rounded-2xl blur-lg -z-10"></div>
              </div>
              
              <div>
                <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text text-transparent">
                  Form Express Service
                </h1>
                <p className="text-foreground/70">Isi form di bawah untuk menggunakan layanan Express Service kami</p>
              </div>
            </div>
          </div>
          
          {showSuccess ? (
            <div className="bg-card/50 backdrop-blur-sm p-8 rounded-2xl border border-border/50 text-center">
              <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-green-500" />
              </div>
              <h2 className="text-2xl font-bold mb-2">Pengajuan Berhasil!</h2>
              <p className="text-foreground/70 mb-4">Pengajuan Express Service Anda telah berhasil dikirim. Tim kami akan segera menghubungi Anda.</p>
              <div className="animate-pulse text-sm text-foreground/60">Mengalihkan kembali ke halaman Express Service...</div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Sender Information */}
              <div className="group relative">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-primary/20 to-primary/10 rounded-2xl blur opacity-0 group-hover:opacity-75 transition duration-500"></div>
                <div className="relative bg-card/50 backdrop-blur-sm p-6 rounded-2xl border border-border/50 hover:border-primary/30 transition-all duration-300">
                  <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center">
                      <User className="w-4 h-4 text-primary" />
                    </div>
                    Informasi Pengirim
                  </h2>
                  
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Nama Lengkap</label>
                      <input
                        type="text"
                        name="senderName"
                        value={formData.senderName}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-3 rounded-lg border ${errors.senderName ? 'border-red-500' : 'border-border'} bg-background/80 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all`}
                        placeholder="Masukkan nama lengkap"
                      />
                      {errors.senderName && (
                        <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          {errors.senderName}
                        </p>
                      )}
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium mb-2">Nomor Telepon</label>
                      <input
                        type="tel"
                        name="senderPhone"
                        value={formData.senderPhone}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-3 rounded-lg border ${errors.senderPhone ? 'border-red-500' : 'border-border'} bg-background/80 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all`}
                        placeholder="Masukkan nomor telepon"
                      />
                      {errors.senderPhone && (
                        <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          {errors.senderPhone}
                        </p>
                      )}
                    </div>
                  </div>
                  
                  <div className="mt-4">
                    <label className="block text-sm font-medium mb-2">Alamat Lengkap</label>
                    <textarea
                      name="senderAddress"
                      value={formData.senderAddress}
                      onChange={handleInputChange}
                      rows={3}
                      className={`w-full px-4 py-3 rounded-lg border ${errors.senderAddress ? 'border-red-500' : 'border-border'} bg-background/80 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all resize-none`}
                      placeholder="Masukkan alamat lengkap"
                    />
                    {errors.senderAddress && (
                      <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        {errors.senderAddress}
                      </p>
                    )}
                  </div>
                </div>
              </div>
              
              {/* Receiver Information */}
              <div className="group relative">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-primary/20 to-primary/10 rounded-2xl blur opacity-0 group-hover:opacity-75 transition duration-500"></div>
                <div className="relative bg-card/50 backdrop-blur-sm p-6 rounded-2xl border border-border/50 hover:border-primary/30 transition-all duration-300">
                  <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center">
                      <MapPin className="w-4 h-4 text-primary" />
                    </div>
                    Informasi Penerima
                  </h2>
                  
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Nama Lengkap</label>
                      <input
                        type="text"
                        name="receiverName"
                        value={formData.receiverName}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-3 rounded-lg border ${errors.receiverName ? 'border-red-500' : 'border-border'} bg-background/80 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all`}
                        placeholder="Masukkan nama lengkap"
                      />
                      {errors.receiverName && (
                        <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          {errors.receiverName}
                        </p>
                      )}
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium mb-2">Nomor Telepon</label>
                      <input
                        type="tel"
                        name="receiverPhone"
                        value={formData.receiverPhone}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-3 rounded-lg border ${errors.receiverPhone ? 'border-red-500' : 'border-border'} bg-background/80 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all`}
                        placeholder="Masukkan nomor telepon"
                      />
                      {errors.receiverPhone && (
                        <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          {errors.receiverPhone}
                        </p>
                      )}
                    </div>
                  </div>
                  
                  <div className="mt-4">
                    <label className="block text-sm font-medium mb-2">Alamat Lengkap</label>
                    <textarea
                      name="receiverAddress"
                      value={formData.receiverAddress}
                      onChange={handleInputChange}
                      rows={3}
                      className={`w-full px-4 py-3 rounded-lg border ${errors.receiverAddress ? 'border-red-500' : 'border-border'} bg-background/80 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all resize-none`}
                      placeholder="Masukkan alamat lengkap"
                    />
                    {errors.receiverAddress && (
                      <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        {errors.receiverAddress}
                      </p>
                    )}
                  </div>
                </div>
              </div>
              
              {/* Package Information */}
              <div className="group relative">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-primary/20 to-primary/10 rounded-2xl blur opacity-0 group-hover:opacity-75 transition duration-500"></div>
                <div className="relative bg-card/50 backdrop-blur-sm p-6 rounded-2xl border border-border/50 hover:border-primary/30 transition-all duration-300">
                  <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center">
                      <Package className="w-4 h-4 text-primary" />
                    </div>
                    Informasi Paket
                  </h2>
                  
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Jenis Paket</label>
                      <select
                        name="packageType"
                        value={formData.packageType}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-3 rounded-lg border ${errors.packageType ? 'border-red-500' : 'border-border'} bg-background/80 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all`}
                      >
                        <option value="">Pilih jenis paket</option>
                        {packageTypes.map((type, index) => (
                          <option key={index} value={type}>{type}</option>
                        ))}
                      </select>
                      {errors.packageType && (
                        <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          {errors.packageType}
                        </p>
                      )}
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium mb-2">Berat (kg)</label>
                      <input
                        type="number"
                        name="weight"
                        value={formData.weight}
                        onChange={handleInputChange}
                        min="0.1"
                        step="0.1"
                        className={`w-full px-4 py-3 rounded-lg border ${errors.weight ? 'border-red-500' : 'border-border'} bg-background/80 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all`}
                        placeholder="Masukkan berat paket"
                      />
                      {errors.weight && (
                        <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          {errors.weight}
                        </p>
                      )}
                    </div>
                  </div>
                  
                  <div className="mt-4">
                    <label className="block text-sm font-medium mb-2">Dimensi (P x L x T cm)</label>
                    <input
                      type="text"
                      name="dimensions"
                      value={formData.dimensions}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 rounded-lg border border-border bg-background/80 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                      placeholder="Contoh: 30 x 20 x 15"
                    />
                  </div>
                  
                  <div className="mt-4">
                    <label className="block text-sm font-medium mb-2">Tujuan Pengiriman</label>
                    <select
                      name="destination"
                      value={formData.destination}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3 rounded-lg border ${errors.destination ? 'border-red-500' : 'border-border'} bg-background/80 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all`}
                    >
                      <option value="">Pilih tujuan pengiriman</option>
                      {pricing.map((item, index) => (
                        <option key={index} value={item.destination}>{item.destination}</option>
                      ))}
                    </select>
                    {errors.destination && (
                      <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        {errors.destination}
                      </p>
                    )}
                  </div>
                  
                  <div className="mt-4">
                    <label className="block text-sm font-medium mb-2">Instruksi Khusus (opsional)</label>
                    <textarea
                      name="specialInstructions"
                      value={formData.specialInstructions}
                      onChange={handleInputChange}
                      rows={2}
                      className="w-full px-4 py-3 rounded-lg border border-border bg-background/80 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all resize-none"
                      placeholder="Masukkan instruksi khusus untuk pengiriman"
                    />
                  </div>
                  
                  <div className="mt-4">
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        name="insurance"
                        checked={formData.insurance}
                        onChange={handleInputChange}
                        className="w-5 h-5 rounded border-border text-primary focus:ring-primary/50"
                      />
                      <span className="text-sm">Saya ingin menambahkan asuransi (+5% dari total harga)</span>
                    </label>
                  </div>
                </div>
              </div>
              
              {/* Price Calculation */}
              <div className="group relative">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-primary/20 to-primary/10 rounded-2xl blur opacity-0 group-hover:opacity-75 transition duration-500"></div>
                <div className="relative bg-card/50 backdrop-blur-sm p-6 rounded-2xl border border-border/50 hover:border-primary/30 transition-all duration-300">
                  <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center">
                      <Calculator className="w-4 h-4 text-primary" />
                    </div>
                    Perhitungan Harga
                  </h2>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-foreground/70">Harga Dasar:</span>
                      <span className="font-medium">
                        {formData.destination && formData.weight 
                          ? `Rp ${pricing.find(p => p.destination === formData.destination)?.basePrice.toLocaleString('id-ID') || 0}`
                          : 'Rp 0'
                        }
                      </span>
                    </div>
                    
                    {formData.weight && parseFloat(formData.weight) > 5 && (
                      <div className="flex justify-between">
                        <span className="text-foreground/70">Biaya Tambahan Berat:</span>
                        <span className="font-medium">
                          Rp {((parseFloat(formData.weight) - 5) * 20000).toLocaleString('id-ID')}
                        </span>
                      </div>
                    )}
                    
                    {formData.insurance && (
                      <div className="flex justify-between">
                        <span className="text-foreground/70">Biaya Asuransi (5%):</span>
                        <span className="font-medium">
                          Rp {(calculatePrice() * 0.05).toLocaleString('id-ID')}
                        </span>
                      </div>
                    )}
                    
                    <div className="border-t border-border pt-3 flex justify-between">
                      <span className="font-semibold">Total Harga:</span>
                      <span className="font-bold text-primary text-lg">
                        Rp {calculatePrice().toLocaleString('id-ID')}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Submit Button */}
              <div className="flex justify-center">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="group relative inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-primary to-primary/90 text-primary-foreground rounded-xl font-semibold text-lg shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transform hover:-translate-y-0.5 transition-all duration-300 overflow-hidden disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin"></div>
                      <span className="relative z-10">Memproses...</span>
                    </>
                  ) : (
                    <>
                      <span className="relative z-10">Ajukan Express Service</span>
                      <div className="w-5 h-5 relative z-10 transform group-hover:translate-x-1 transition-transform">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <line x1="5" y1="12" x2="19" y2="12"></line>
                          <polyline points="12 5 19 12 12 19"></polyline>
                        </svg>
                      </div>
                    </>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-r from-primary/90 to-primary opacity-0 group-hover:opacity-100 transition-opacity"></div>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default ExpressServiceForm;