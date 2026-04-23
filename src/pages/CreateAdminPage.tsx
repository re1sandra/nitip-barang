// src/pages/CreateAdminPage.tsx
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle, CheckCircle, RefreshCw } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { createAdminAccount, checkAdminAccount } from "@/utils/createAdmin";

const CreateAdminPage = () => {
  const [result, setResult] = useState<{ success: boolean; message?: string; error?: string } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [adminStatus, setAdminStatus] = useState<any>(null);

  // Periksa status akun admin saat halaman dimuat
  useEffect(() => {
    const checkAdmin = async () => {
      setIsChecking(true);
      try {
        const status = await checkAdminAccount();
        setAdminStatus(status);
      } catch (error) {
        console.error('Error checking admin status:', error);
      } finally {
        setIsChecking(false);
      }
    };
    
    checkAdmin();
  }, []);

  const handleCreateAdmin = async () => {
    setIsLoading(true);
    setResult(null);
    
    try {
      const response = await createAdminAccount();
      setResult(response);
      
      // Refresh status setelah membuat admin
      if (response.success) {
        const status = await checkAdminAccount();
        setAdminStatus(status);
      }
    } catch (error) {
      setResult({ success: false, error: 'An unexpected error occurred' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-extrabold text-gray-900">Buat Akun Admin</h1>
          <p className="mt-2 text-sm text-gray-600">
            Buat akun admin untuk dashboard Nitip Barang
          </p>
        </div>
        
        {/* Status Akun Admin */}
        {adminStatus && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Status Akun Admin</CardTitle>
            </CardHeader>
            <CardContent>
              {adminStatus.success ? (
                <div className="space-y-2">
                  <p><strong>Email:</strong> {adminStatus.data.user.email}</p>
                  <p><strong>ID:</strong> {adminStatus.data.user.id}</p>
                  <p><strong>Role:</strong> {adminStatus.data.profile?.role || 'Not set'}</p>
                  <p><strong>Status:</strong> 
                    <span className={adminStatus.data.user.email_confirmed_at ? 'text-green-600' : 'text-orange-600'}>
                      {adminStatus.data.user.email_confirmed_at ? 'Email confirmed' : 'Email not confirmed'}
                    </span>
                  </p>
                  {!adminStatus.data.user.email_confirmed_at && (
                    <Alert>
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>
                        Email admin belum dikonfirmasi. Klik "Buat Akun Admin" untuk mengkonfirmasi email.
                      </AlertDescription>
                    </Alert>
                  )}
                </div>
              ) : (
                <p className="text-red-600">{adminStatus.error}</p>
              )}
            </CardContent>
          </Card>
        )}
        
        <Card>
          <CardHeader>
            <CardTitle className="text-xl">Buat Akun Admin</CardTitle>
            <CardDescription>
              Email: adminNitipBarang@gmail.com<br />
              Password: adminbarang
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {result && (
              <Alert variant={result.success ? "default" : "destructive"}>
                {result.success ? (
                  <CheckCircle className="h-4 w-4" />
                ) : (
                  <AlertCircle className="h-4 w-4" />
                )}
                <AlertDescription>
                  {result.message || (result.error && 'Error: ' + result.error)}
                </AlertDescription>
              </Alert>
            )}
            <Button 
              onClick={handleCreateAdmin} 
              disabled={isLoading || isChecking}
              className="w-full"
            >
              {isLoading ? "Memproses..." : "Buat Akun Admin"}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default CreateAdminPage;