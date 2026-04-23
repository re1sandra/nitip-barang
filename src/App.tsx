// src/App.tsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate, useLocation } from "react-router-dom";
import { AuthProvider, useAuth } from './contexts/AuthContext';

// Layout Components
import Navbar from "./components/layout/Navbar";
import Footer from "./components/common/Footer"; 

// Section Components (untuk homepage)
import HeroSection from "./components/sections/HeroSection";
import ServicesSection from "./components/sections/ServicesSection";
import HowItWorksSection from "./components/sections/HowItWorksSection";
import TravelersSection from "./components/sections/TravelersSection";
import CTASection from "./components/sections/CTASection";

// Auth Pages
import ProtectedRoute from './ProtectedRoute';
import CustomerLoginPage from "./pages/CustomerLoginPage";
import TravelerLoginPage from "./pages/TravelerLoginPage";
import PosLoginPage from "./pages/PosLoginPage";
import RegisterPage from "./pages/RegisterPage";
// TAMBAHKAN IMPORT UNTUK ADMIN
import AdminLoginPage from "./pages/AdminLoginPage";
import AdminDashboardPage from "./pages/AdminDashboardPage";
import CreateAdminPage from "./pages/CreateAdminPage";
import ProfilePage from "./pages/ProfilePage";

// Service Pages
import SendPackagePage from "./pages/SendPackagePage";
import BecomePartnerPage from "./pages/BecomePartnerPage";
import TravelersPage from "./pages/TravelersPage";
import TitipBeliPage from "./pages/TitipBeliPage";
import CheckoutPage from "./pages/CheckoutPage"; 
import PaymentPage from "./pages/PaymentPage";


// Dashboard Pages
import CustomerDashboardPage from "./pages/CustomerDashboardPage";
import PosDashboardPage from "./pages/PosDashboardPage";
import TravelerDashboardPage from "./pages/TravelerDashboardPage";

// ... (import semua page lainnya tetap sama) ...
import KirimBarang from './pages/Layanan/KirimBarang';
import ExpressService from './pages/Layanan/ExpressService';
import Tracking from './pages/Layanan/Tracking';
import TitipBeli from './pages/Layanan/TitipBeli';
import JadiTraveler from './pages/Mitra/JadiTraveler';
import JadiMitraPos from './pages/Mitra/JadiMitraPos';
import PanduanMitra from './pages/Mitra/PanduanMitra';
import BonusReward from './pages/Mitra/BonusReward';
import TentangKami from './pages/Perusahaan/TentangKami';
import Karir from './pages/Perusahaan/Karir';
import Blog from './pages/Perusahaan/Blog';
import PressKit from './pages/Perusahaan/PressKit';
import PusatBantuan from './pages/Bantuan/PusatBantuan';
import SyaratKetentuan from "./pages/Bantuan/SyaratKetentuan";
import KebijakanPrivasi from "./pages/Bantuan/KebijakanPrivasi";
import HubungiKami from "./pages/Bantuan/HubungiKami";
import WaitingVerificationPage from "./pages/WaitingVerificationPage";
import AdminUserDetailPage from "./pages/AdminUserDetailPage";

// Layout wrapper untuk halaman dengan navbar dan footer
const Layout = ({ children }: { children: React.ReactNode }) => (
  <>
    <Navbar />
    <main>{children}</main>
    <Footer />
  </>
);

// Layout untuk halaman tanpa footer (login, register)
const AuthLayout = ({ children }: { children: React.ReactNode }) => (
  <>
    <Navbar />
    <main>{children}</main>
  </>
);

// Layout untuk halaman admin (tanpa navbar dan footer)
const AdminLayout = ({ children }: { children: React.ReactNode }) => (
  <main>{children}</main>
);

// Homepage component
const HomePage = () => (
  <>
    <HeroSection />
    <ServicesSection />
    <HowItWorksSection />
    <TravelersSection />
    <CTASection />
  </>
);

// Komponen untuk menangani redirect setelah login
const LoginRedirectHandler = () => {
  const { user, status } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  React.useEffect(() => {
  if (status === 'authenticated' && location.pathname.startsWith('/login') && !location.pathname.startsWith('/admin/login')) {
      let destination: string | undefined;

      // 1. Cek di location.state
      if (location.state && (location.state as any).from) {
        // Handle both string and object cases
        if (typeof (location.state as any).from === 'string') {
          destination = (location.state as any).from;
        } else if ((location.state as any).from.pathname) {
          destination = (location.state as any).from.pathname;
        }
      }
      
      // 2. If no destination from state, check URL search parameter
      if (!destination) {
        const urlParams = new URLSearchParams(location.search);
        const redirectPath = urlParams.get('redirect');
        if (redirectPath) {
          destination = redirectPath;
        }
      }

      // 3. Default ke dashboard
      if (!destination) {
        destination = `/${user?.role || 'customer'}/dashboard`;
      }
      
      navigate(destination, { replace: true });
    }
  }, [status, location, user, navigate]);

  return null; // Return null instead of loading spinner
};

function AppContent() {
  const { user, status } = useAuth();
  const location = useLocation();

  return (
    <div className="min-h-screen bg-background">
      <Routes>
        {/* --- PUBLIC ROUTES (SELALU TERSEDIA) --- */}
        <Route path="/" element={<Layout><HomePage /></Layout>} />
        
        {/* --- AUTH ROUTES --- */}
        <Route path="/login" element={<Navigate to="/login/customer" replace />} />
        <Route path="/login/customer" element={<AuthLayout><CustomerLoginPage /></AuthLayout>} />
        <Route path="/login/traveler" element={<AuthLayout><TravelerLoginPage /></AuthLayout>} />
        <Route path="/login/pos" element={<AuthLayout><PosLoginPage /></AuthLayout>} />
        
        {/* --- ADMIN AUTH ROUTES --- */}
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/create-admin" element={<AdminLayout><CreateAdminPage /></AdminLayout>} />
        
        <Route path="/register" element={<AuthLayout><RegisterPage /></AuthLayout>} />
        <Route path="/register/customer" element={<AuthLayout><RegisterPage /></AuthLayout>} />
        <Route path="/register/traveler" element={<AuthLayout><RegisterPage /></AuthLayout>} />
        <Route path="/register/pos" element={<AuthLayout><RegisterPage /></AuthLayout>} />

        {/* --- PROTECTED ROUTES --- */}
        <Route path="/send-package" element={
          <ProtectedRoute allowedRoles={['customer']}>
            <Layout><SendPackagePage /></Layout>
          </ProtectedRoute>
        } />
        <Route path="/titip-beli" element={
          <ProtectedRoute allowedRoles={['customer']}>
            <Layout><TitipBeliPage /></Layout>
          </ProtectedRoute>
        } />
        <Route path="/checkout" element={
          <ProtectedRoute allowedRoles={['customer']}>
            <Layout><CheckoutPage /></Layout>
          </ProtectedRoute>
        } />
        <Route
          path="/payment"
          element={
            <ProtectedRoute allowedRoles={['customer']}>
              <Layout>
                <PaymentPage />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route path="/customer/dashboard" element={
          <ProtectedRoute allowedRoles={['customer']}>
            <main><CustomerDashboardPage /></main>
          </ProtectedRoute>
        } />
        <Route path="/traveler/dashboard" element={
          <ProtectedRoute allowedRoles={['traveler']}>
            <main><TravelerDashboardPage /></main>
          </ProtectedRoute>
        } />
        <Route path="/pos/dashboard" element={
          <ProtectedRoute allowedRoles={['pos']}>
            <main><PosDashboardPage /></main>
          </ProtectedRoute>
        } />
        <Route path="/:role/profile" element={
          <ProtectedRoute allowedRoles={['customer', 'traveler', 'pos']}>
            <Layout><ProfilePage /></Layout>
          </ProtectedRoute>
        } />
        
        {/* --- ADMIN ROUTES --- */}
        <Route path="/admin/dashboard" element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminLayout><AdminDashboardPage /></AdminLayout>
          </ProtectedRoute>
        } />

        <Route path="/waiting-verification" element={
          <ProtectedRoute allowedRoles={['customer','traveler','pos']}>
            <AuthLayout>
              <WaitingVerificationPage />
            </AuthLayout>
          </ProtectedRoute>
        } />

        <Route path="/admin/users/:id" element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminLayout>
              <AdminUserDetailPage />
            </AdminLayout>
          </ProtectedRoute>
        } />

        {/* --- INFORMASI PAGES (PUBLIC) --- */}
        <Route path="/become-partner" element={<Layout><BecomePartnerPage /></Layout>} />
        <Route path="/travelers" element={<Layout><TravelersPage /></Layout>} />
        <Route path="/kirim-barang" element={<Layout><KirimBarang /></Layout>} />
        <Route path="/express-service" element={<Layout><ExpressService /></Layout>} />
        <Route path="/tracking" element={<Layout><Tracking /></Layout>} />
        <Route path="/jadi-traveler" element={<Layout><JadiTraveler /></Layout>} />
        <Route path="/jadi-mitra-pos" element={<Layout><JadiMitraPos /></Layout>} />
        <Route path="/panduan-mitra" element={<Layout><PanduanMitra /></Layout>} />
        <Route path="/bonus-reward" element={<Layout><BonusReward /></Layout>} />
        <Route path="/tentang-kami" element={<Layout><TentangKami /></Layout>} />
        <Route path="/Layanan/titip-beli" element={<Layout><TitipBeli /></Layout>} />
        <Route path="/karir" element={<Layout><Karir /></Layout>} />
        <Route path="/blog" element={<Layout><Blog /></Layout>} />
        <Route path="/press-kit" element={<Layout><PressKit /></Layout>} />
        <Route path="/pusat-bantuan" element={<Layout><PusatBantuan /></Layout>} />
        <Route path="/syarat-ketentuan" element={<Layout><SyaratKetentuan /></Layout>} />
        <Route path="/kebijakan-privasi" element={<Layout><KebijakanPrivasi /></Layout>} />
        <Route path="/hubungi-kami" element={<Layout><HubungiKami /></Layout>} />
        
        {/* --- CATCH-ALL ROUTE --- */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      
      {/* Add the redirect handler */}
      <LoginRedirectHandler />
    </div>
  );
}

// Komponen App utama
function App() {
  return (
    <Router>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </Router>
  );
}

export default App;