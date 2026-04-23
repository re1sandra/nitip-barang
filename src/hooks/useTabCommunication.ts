// src/hooks/useTabCommunication.ts
import { useEffect } from 'react';

export const useTabCommunication = () => {
  useEffect(() => {
    // Dengarkan perubahan di tab lain
    const handleStorageChange = (event: StorageEvent) => {
      // StorageEvent hanya terpicu saat ada perubahan di tab LAIN, bukan tab yang sama
      if (event.key === 'supabase.auth.token') {
        // Token berubah di tab lain, refresh halaman
        window.location.reload();
      }
    };

    // Tambahkan event listener
    window.addEventListener('storage', handleStorageChange);

    // Bersihkan event listener saat komponen unmount
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);
};