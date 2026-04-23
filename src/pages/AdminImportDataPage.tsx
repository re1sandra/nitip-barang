// src/pages/AdminImportDataPage.tsx
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from '@/lib/supabaseClient';
import { ArrowLeft, Upload, CheckCircle, AlertCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";

const AdminImportDataPage = () => {
  const navigate = useNavigate();
  const [isImporting, setIsImporting] = useState(false);
  const [importResult, setImportResult] = useState<{
    success: boolean;
    message: string;
    details?: any;
  } | null>(null);

  // Data traveler yang akan diimport
  const mockTravelers = [
    { 
      id: "traveler-1", 
      name: "Ahmad Rizky", 
      email: "ahmad.rizky@example.com",
      role: "traveler",
      rating: 4.9, 
      trips: 124, 
      verified: true,
      is_active: true,
      bio: "Traveler berpengalaman dengan rute favorit Jakarta-Surabaya",
      phone: "+62 812-3456-7890",
      address: "Jl. Sudirman No. 123, Jakarta Pusat",
      city: "Jakarta",
      postal_code: "10110",
      date_of_birth: "1990-05-15",
      photo_url: "https://randomuser.me/api/portraits/men/1.jpg"
    },
    { 
      id: "traveler-2", 
      name: "Siti Nurhaliza", 
      email: "siti.nurhaliza@example.com",
      role: "traveler",
      rating: 4.8, 
      trips: 89, 
      verified: true,
      is_active: true,
      bio: "Suka membantu orang dengan mengantarkan barang",
      phone: "+62 813-2345-6789",
      address: "Jl. Braga No. 45, Bandung",
      city: "Bandung",
      postal_code: "40111",
      date_of_birth: "1992-08-22",
      photo_url: "https://randomuser.me/api/portraits/women/1.jpg"
    },
    { 
      id: "traveler-3", 
      name: "Budi Santoso", 
      email: "budi.santoso@gmail.com",
      role: "traveler",
      rating: 4.7, 
      trips: 156, 
      verified: true,
      is_active: true,
      bio: "Traveler rutin rute Semarang-Bali",
      phone: "+62 814-3456-7890",
      address: "Jl. Pemuda No. 67, Semarang",
      city: "Semarang",
      postal_code: "50132",
      date_of_birth: "1988-12-10",
      photo_url: "https://randomuser.me/api/portraits/men/2.jpg"
    },
    { 
      id: "traveler-4", 
      name: "Dewi Lestari", 
      email: "dewi.lestari@gmail.com",
      role: "traveler",
      rating: 5.0, 
      trips: 67, 
      verified: true,
      is_active: true,
      bio: "Sering melakukan perjalanan bisnis ke Jakarta",
      phone: "+62 815-4567-8901",
      address: "Jl. Sukarno Hatta No. 89, Malang",
      city: "Malang",
      postal_code: "65141",
      date_of_birth: "1995-03-25",
      photo_url: "https://randomuser.me/api/portraits/women/2.jpg"
    },
    { 
      id: "traveler-5", 
      name: "Rizki Pratama", 
      email: "rizki.pratama@gmail.com",
      role: "traveler",
      rating: 4.6, 
      trips: 201, 
      verified: true,
      is_active: true,
      bio: "Traveler dengan jadwal fleksibel ke berbagai kota",
      phone: "+62 816-5678-9012",
      address: "Jl. Thamrin No. 234, Jakarta",
      city: "Jakarta",
      postal_code: "10250",
      date_of_birth: "1987-07-18",
      photo_url: "https://randomuser.me/api/portraits/men/3.jpg"
    },
  ];

  // Data routes yang akan diimport
  const mockRoutes = [
    {
      id: "route-1",
      traveler_id: "traveler-1",
      from_city: "Jakarta",
      to_city: "Surabaya",
      from_province: "DKI Jakarta",
      to_province: "Jawa Timur",
      travel_date: "2026-01-28",
      estimated_arrival_date: "2026-01-29",
      status: "active",
      price: 150000,
      capacity_kg: 5,
      available_kg: 3,
      notes: "Berangkat pagi, tiba sore hari"
    },
    {
      id: "route-2",
      traveler_id: "traveler-2",
      from_city: "Bandung",
      to_city: "Yogyakarta",
      from_province: "Jawa Barat",
      to_province: "DI Yogyakarta",
      travel_date: "2026-01-29",
      estimated_arrival_date: "2026-01-29",
      status: "active",
      price: 100000,
      capacity_kg: 4,
      available_kg: 2,
      notes: "Via Tol Cipularang"
    },
    {
      id: "route-3",
      traveler_id: "traveler-3",
      from_city: "Semarang",
      to_city: "Denpasar",
      from_province: "Jawa Tengah",
      to_province: "Bali",
      travel_date: "2026-01-30",
      estimated_arrival_date: "2026-01-31",
      status: "active",
      price: 200000,
      capacity_kg: 6,
      available_kg: 4,
      notes: "Menggunakan kapal feri"
    },
    // ... tambahkan route lainnya sesuai kebutuhan
  ];

  const handleImportData = async () => {
    try {
      setIsImporting(true);
      setImportResult(null);

      // Import data traveler
      const { data: travelersData, error: travelersError } = await supabase
        .from('profiles')
        .upsert(mockTravelers, { onConflict: 'id' })
        .select();

      if (travelersError) {
        throw new Error(`Error importing travelers: ${travelersError.message}`);
      }

      // Import data routes
      const { data: routesData, error: routesError } = await supabase
        .from('traveler_routes')
        .upsert(mockRoutes, { onConflict: 'id' })
        .select();

      if (routesError) {
        throw new Error(`Error importing routes: ${routesError.message}`);
      }

      setImportResult({
        success: true,
        message: "Data berhasil diimpor ke Supabase!",
        details: {
          travelers: travelersData.length,
          routes: routesData.length
        }
      });
    } catch (error) {
      console.error('Error importing data:', error);
      setImportResult({
        success: false,
        message: error instanceof Error ? error.message : "Terjadi kesalahan saat mengimpor data",
        details: error
      });
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <div className="container-custom section-padding py-16">
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <Button variant="ghost" className="mb-4 px-0" onClick={() => navigate("/admin")}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Kembali ke Dashboard
          </Button>
          <h1 className="text-3xl font-bold">Import Data Traveler</h1>
          <p className="text-muted-foreground mt-2">
            Import data traveler dan rute dari mock data ke Supabase
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Import Data</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <h3 className="font-medium text-blue-900 mb-2">Data yang akan diimport:</h3>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• {mockTravelers.length} data traveler</li>
                <li>• {mockRoutes.length} data rute perjalanan</li>
              </ul>
            </div>

            <Button 
              onClick={handleImportData} 
              disabled={isImporting}
              className="w-full"
            >
              {isImporting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Mengimport Data...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4 mr-2" />
                  Import Data ke Supabase
                </>
              )}
            </Button>

            {importResult && (
              <div className={`p-4 rounded-lg ${
                importResult.success 
                  ? 'bg-green-50 border border-green-200' 
                  : 'bg-red-50 border border-red-200'
              }`}>
                <div className="flex items-start gap-3">
                  {importResult.success ? (
                    <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />
                  )}
                  <div>
                    <h3 className={`font-medium ${
                      importResult.success ? 'text-green-900' : 'text-red-900'
                    }`}>
                      {importResult.success ? 'Berhasil' : 'Gagal'}
                    </h3>
                    <p className={`text-sm mt-1 ${
                      importResult.success ? 'text-green-800' : 'text-red-800'
                    }`}>
                      {importResult.message}
                    </p>
                    {importResult.details && (
                      <details className="mt-2">
                        <summary className="text-sm cursor-pointer">Detail</summary>
                        <pre className="mt-2 text-xs bg-white p-2 rounded border overflow-auto">
                          {JSON.stringify(importResult.details, null, 2)}
                        </pre>
                      </details>
                    )}
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminImportDataPage;