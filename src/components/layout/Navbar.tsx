// src/components/layout/Navbar.tsx
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Menu, X, Package, User, ChevronDown, LogOut, Settings, Home, AlertCircle, UserPlus, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from '@/contexts/AuthContext';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";

interface StoredAccount {
  user: {
    id: string;
    email: string;
    user_metadata: {
      name: string;
      role: 'customer' | 'traveler' | 'pos';
    };
  };
}

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  
  
  const { 
    status, 
    user,
    accounts,
    logout,
    switchAccount
  } = useAuth();

  // Filter untuk menghindari duplikasi akun berdasarkan ID
  const uniqueAccounts = accounts?.filter((account, index, self) => 
    index === self.findIndex((a) => a.user.id === account.user.id)
  ) || [];

  const navLinks = [
    { name: "Beranda", href: "/" },
    { name: "Layanan", href: "#services" },
    { name: "Cara Kerja", href: "#how-it-works" },
    { name: "Mitra", href: "#partners" },
  ];

  const handleLogout = async (accountId?: string) => {
  setIsLoggingOut(true);
  try {
    await logout(accountId); // pakai yang sudah ada
    navigate('/');
  } catch (error) {
    console.error("Error during logout:", error);
    navigate('/');
  } finally {
    setTimeout(() => setIsLoggingOut(false), 300);
  }
};

const handleSwitchAccount = async (userId: string) => {
  try {
    await switchAccount(userId); // pakai yang sudah ada
  } catch (error) {
    console.error("Error switching account:", error);
  }
};

  const handleAddNewAccount = () => {
    navigate('/login?addAccount=true');
  };

  return (
    <>
      {isLoggingOut && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center">
          <div className="bg-white rounded-lg p-6 shadow-lg max-w-sm mx-4">
              <div className="flex items-center justify-center">
                  <div className="w-8 h-8 animate-spin rounded-full border-2 border-primary border-t-transparent"></div>
              </div>
              <p className="text-lg font-medium mt-4 text-center">Sedang keluar...</p>
          </div>
        </div>
      )}
      
      <nav className="fixed top-0 left-0 right-0 z-50 bg-card/80 backdrop-blur-lg border-b">
        <div className="container-custom">
          <div className="flex items-center justify-between h-16 px-4 md:px-6">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
                <Package className="w-6 h-6 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold text-foreground">
                Nitip<span className="text-primary">Barang</span>
              </span>
            </Link>

            <div className="hidden md:flex items-center gap-8">
              {navLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  className="text-muted-foreground hover:text-foreground transition-colors font-medium"
                >
                  {link.name}
                </a>
              ))}
            </div>

            <div className="hidden md:flex items-center gap-3">
              {status === 'authenticated' && user && uniqueAccounts.length > 0 ? (
                <>
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      if (user.role === 'customer') {
                        navigate('/send-package');
                      } else {
                        navigate(`/${user.role}/dashboard`);
                      }
                    }}
                  >
                    {user.role === 'customer' && 'Kirim Barang'}
                    {user.role === 'traveler' && 'Cari Order'}
                    {user.role === 'pos' && 'Kelola Barang'}
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" className="gap-2">
                        <Users className="w-4 h-4" />
                        {user.name || 'Akun Saya'}
                        <ChevronDown className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56">
                      <DropdownMenuLabel>Akun yang Login</DropdownMenuLabel>
                      {uniqueAccounts.map((account, index) => (
                        <DropdownMenuItem 
                          key={`account-${account.user.id}-${index}`} // Key unik dengan kombinasi ID dan index
                          onClick={() => handleSwitchAccount(account.user.id)}
                          className={user.id === account.user.id ? "bg-muted" : ""}
                        >
                          <div className="flex items-center gap-2 w-full">
                            <User className="w-4 h-4" />
                            <div className="flex flex-col items-start">
                              <span className="font-medium">{account.user.user_metadata.name}</span>
                              <span className="text-xs text-muted-foreground">{account.user.user_metadata.role}</span>
                            </div>
                            {user.id === account.user.id && (
                              <div className="ml-auto w-2 h-2 bg-green-500 rounded-full"></div>
                            )}
                          </div>
                        </DropdownMenuItem>
                      ))}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => navigate(`/${user.role}/dashboard`)}>
                        <Home className="w-4 h-4 mr-2" />
                        Dashboard
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => navigate(`/${user.role}/profile`)}>
                        <Settings className="w-4 h-4 mr-2" />
                        Profil
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={handleAddNewAccount}>
                        <UserPlus className="w-4 h-4 mr-2" />
                        Tambah Akun
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => handleLogout(user.id)}>
                        <LogOut className="w-4 h-4 mr-2" />
                        Keluar dari Akun Ini
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleLogout()}>
                        <LogOut className="w-4 h-4 mr-2" />
                        Keluar Semua Akun
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </>
              ) : (
                <>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button 
                        variant="outline" 
                        className="gap-2 hover:bg-orange-400 hover:text-white hover:border-yellow-300 transition-all duration-300"
                      >
                        <User className="w-4 h-4" />
                        Masuk
                        <ChevronDown className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                      <DropdownMenuItem onClick={() => navigate("/login/customer")}>
                        Customer
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => navigate("/login/traveler")}>
                        Mitra Traveler
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => navigate("/login/pos")}>
                        Mitra Pos
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                  <Button 
                    className="bg-gradient-to-r from-primary to-primary/80 border-0"
                    onClick={() => navigate("/register")}
                  >
                    Daftar Sekarang
                  </Button>
                </>
              )}
            </div>

            <button
              className="md:hidden p-2 rounded-lg hover:bg-muted transition-colors"
              onClick={() => setIsOpen(!isOpen)}
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          <AnimatePresence>
            {isOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="md:hidden border-t bg-card"
              >
                <div className="px-4 py-4 space-y-3">
                  {navLinks.map((link) => (
                    <a
                      key={link.name}
                      href={link.href}
                      className="block py-2 text-muted-foreground hover:text-foreground transition-colors font-medium"
                      onClick={() => setIsOpen(false)}
                    >
                      {link.name}
                    </a>
                  ))}

                  {status === 'authenticated' && user && uniqueAccounts.length > 0 ? (
                    <>
                      <div className="pt-4 border-t">
                        <p className="text-sm text-muted-foreground font-medium">Akun yang Login:</p>
                        {uniqueAccounts.map((account, index) => (
                          <div 
                            key={`mobile-account-${account.user.id}-${index}`} // Key unik untuk mobile view
                            className={`flex items-center justify-between p-2 rounded-md ${user.id === account.user.id ? "bg-muted" : ""}`}
                          >
                            <button 
                              onClick={() => { 
                                handleSwitchAccount(account.user.id);
                                setIsOpen(false); 
                              }} 
                              className="flex items-center gap-2"
                            >
                              <User className="w-4 h-4" />
                              <div className="flex flex-col items-start">
                                <span className="font-medium">{account.user.user_metadata.name}</span>
                                <span className="text-xs text-muted-foreground">{account.user.user_metadata.role}</span>
                              </div>
                            </button>
                            {user.id === account.user.id && (
                              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                            )}
                          </div>
                        ))}
                      </div>
                      <button 
                        onClick={() => { 
                          navigate(`/${user.role}/dashboard`); 
                          setIsOpen(false); 
                        }} 
                        className="w-full text-left py-2 text-foreground hover:text-primary flex items-center"
                      >
                        <Home className="w-4 h-4 mr-2" />
                        Dashboard
                      </button>
                      <button 
                        onClick={() => { 
                          navigate(`/${user.role}/profile`); 
                          setIsOpen(false); 
                        }} 
                        className="w-full text-left py-2 text-foreground hover:text-primary flex items-center"
                      >
                        <Settings className="w-4 h-4 mr-2" />
                        Profil
                      </button>
                      <button 
                        onClick={() => { 
                          handleAddNewAccount();
                          setIsOpen(false);
                        }} 
                        className="w-full text-left py-2 text-foreground hover:text-primary flex items-center"
                      >
                        <UserPlus className="w-4 h-4 mr-2" />
                        Tambah Akun
                      </button>
                      <button 
                        onClick={() => { 
                          handleLogout(user.id);
                          setIsOpen(false); 
                        }} 
                        className="w-full text-left py-2 text-red-500 hover:text-red-600 flex items-center"
                        disabled={isLoggingOut}
                      >
                        {isLoggingOut ? (
                          <>
                            <div className="w-4 h-4 mr-2 animate-spin rounded-full border-2 border-red-500 border-t-transparent"></div>
                            Keluar...
                          </>
                        ) : (
                          <>
                            <LogOut className="w-4 h-4 mr-2" />
                            Keluar dari Akun Ini
                          </>
                        )}
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="pt-4 border-t space-y-2">
                        <p className="text-sm text-muted-foreground font-medium">Masuk sebagai:</p>
                        <button 
                          onClick={() => { navigate("/login/customer"); setIsOpen(false); }} 
                          className="w-full text-left py-2 text-foreground hover:text-primary flex items-center"
                        >
                          Customer
                        </button>
                        <button 
                          onClick={() => { navigate("/login/traveler"); setIsOpen(false); }} 
                          className="w-full text-left py-2 text-foreground hover:text-primary flex items-center"
                        >
                          Mitra Traveler
                        </button>
                        <button 
                          onClick={() => { navigate("/login/pos"); setIsOpen(false); }} 
                          className="w-full text-left py-2 text-foreground hover:text-primary flex items-center"
                        >
                          Mitra Pos
                        </button>
                      </div>
                      <Button className="w-full bg-gradient-to-r from-primary to-primary/80 border-0 mt-4" onClick={() => navigate("/register")}>
                        Daftar Sekarang
                      </Button>
                    </>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </nav>
    </>
  );
};

export default Navbar;