// src/types/auth.ts

export type UserRole = 'customer' | 'traveler' | 'pos';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

// --- TAMBAHKAN ENUM INI ---
// Enum ini mendefinisikan semua kemungkinan status autentikasi
export type AuthStatus = 'idle' | 'loading' | 'authenticated' | 'unauthenticated' | 'confirmation_required';

// --- GANTI INTERFACE INI ---
// Interface AuthState yang baru dan lebih lengkap
export interface AuthState {
  status: AuthStatus; // Ganti dari 'isAuthenticated: boolean' ke 'status: AuthStatus'
  user: User | null;
  token: string | null;
  isLoading: boolean;
}