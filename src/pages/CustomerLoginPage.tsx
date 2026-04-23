// src/pages/login/CustomerLoginPage.tsx

import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { ShoppingBag, ArrowLeft, Mail, Lock, AlertCircle, Eye, EyeOff, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTabCommunication } from '@/hooks/useTabCommunication';

const CustomerLoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, status, user, isLoggingIn, clearError, error: authError } = useAuth();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false);

  useTabCommunication();

  // Reset error ketika user mengetik
  useEffect(() => {
    if (authError) clearError();
  }, [formData.email, formData.password]);

  useEffect(() => {
  if (!user) return;
  if (isRedirecting) {
    if (user.is_verified === false) {
      navigate('/waiting-verification', { replace: true });
    } else {
      navigate('/dashboard', { replace: true });
    }
    setIsRedirecting(false);
  }
}, [user, isRedirecting, navigate]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.email || !formData.password) return;

    setIsRedirecting(true);
    const result = await login(formData.email, formData.password);

    if (!result.success) {
      setIsRedirecting(false);
      return;
    }
  };

  const togglePasswordVisibility = () => setShowPassword(!showPassword);

  // Loader saat status auth belum siap
  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Background animatif */}
      <div className="absolute top-0 -left-4 w-72 h-72 bg-secondary/20 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob pointer-events-none"></div>
      <div className="absolute top-0 -right-4 w-72 h-72 bg-blue-400/20 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000 pointer-events-none"></div>
      <div className="absolute -bottom-8 left-20 w-72 h-72 bg-primary/20 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000 pointer-events-none"></div>

      <div className="relative z-10 flex items-center justify-center min-h-screen p-4">
        <div className="w-full max-w-md">
          <Button
            variant="ghost"
            className="mb-6 text-primary hover:bg-primary/10 hover:text-primary-foreground"
            onClick={() => navigate('/')}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Kembali
          </Button>

          <div className="bg-card/80 backdrop-blur-lg rounded-3xl shadow-2xl p-8 border border-border">
            <div className="text-center mb-8">
              <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <ShoppingBag className="w-10 h-10 text-primary" />
              </div>
              <h2 className="text-3xl font-black text-foreground mb-2">Masuk Sebagai Customer</h2>
              <p className="text-muted-foreground">
                Kirim dan titip beli barang dengan mudah dan aman.
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-6">
              {authError && (
                <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                  <AlertCircle className="w-4 h-4" />
                  {authError}
                </div>
              )}

              <div className="relative">
                <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="w-full pl-12 pr-4 py-4 bg-background/50 border border-border rounded-xl text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="Email"
                  required
                />
              </div>

              <div className="relative">
                <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  className="w-full pl-12 pr-12 py-4 bg-background/50 border border-border rounded-xl text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="Kata Sandi"
                  required
                />
                <button
                  type="button"
                  onClick={togglePasswordVisibility}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground focus:outline-none"
                  aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>

              <Button
                type="submit"
                className="w-full btn-gradient border-0 font-bold py-4 rounded-xl transition-all duration-300 shadow-lg"
                disabled={isLoggingIn || isRedirecting}
              >
                {isLoggingIn ? 'Memproses...' : isRedirecting ? 'Mengarahkan...' : 'Masuk'}
              </Button>
            </form>

            <p className="text-center text-muted-foreground text-sm mt-6">
              Belum punya akun?{' '}
              <Link
                to={`/register/customer${location.search}`}
                className="text-primary font-bold hover:underline"
              >
                Daftar sebagai Customer
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerLoginPage;