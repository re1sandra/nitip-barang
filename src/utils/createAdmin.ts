// src/utils/createAdmin.ts
import { supabase } from '@/lib/supabaseClient';

export const createAdminAccount = async () => {
  try {
    const adminEmail = 'adminNitipBarang@gmail.com';
    const adminPassword = 'adminbarang';

    console.log('Attempting to create or sign in admin user...');
    
    // Langsung coba untuk sign up. Jika user sudah ada, akan error.
    const { data, error } = await supabase.auth.signUp({
      email: adminEmail,
      password: adminPassword,
      options: {
        // Tidak perlu email redirect untuk admin
        data: {
          name: 'Admin',
          role: 'admin'
        }
      }
    });

    if (error) {
      // Jika error karena user sudah terdaftar, itu bukan masalah, kita lanjutkan ke login.
      if (error.message.includes('User already registered')) {
        console.log('Admin user already exists. Proceeding to login.');
        // Coba login langsung
        const { error: loginError } = await supabase.auth.signInWithPassword({
          email: adminEmail,
          password: adminPassword,
        });
        
        if (loginError) {
          // Jika login gagal karena email belum dikonfirmasi, kita punya masalah.
          // Karena kita tidak bisa mengkonfirmasi email dari sisi klien, kita berikan pesan error yang jelas.
          if (loginError.message.includes('Email not confirmed')) {
            return {
              success: false,
              error: 'Akun admin ada tetapi email belum dikonfirmasi. Gunakan Supabase Dashboard untuk mengkonfirmasi email secara manual atau buat ulang akun.',
            };
          }
          console.error('Error during admin login:', loginError);
          return { success: false, error: loginError.message };
        }
        
        console.log('Admin login successful.');
        return { success: true, message: 'Admin login successful.' };
      }
      
      // Error lainnya
      console.error('Error creating admin account:', error);
      return { success: false, error: error.message };
    }

    // Jika signup berhasil dan kita mendapatkan session, berarti semua baik-baik saja.
    if (data.session) {
      console.log('Admin account created and logged in successfully.');
      return { success: true, message: 'Admin account created and logged in successfully.' };
    }
    
    // Jika signup berhasil tapi tidak ada session (memerlukan konfirmasi email)
    console.log('Admin account created but requires email confirmation.');
    return {
      success: false,
      error: 'Akun admin berhasil dibuat tetapi memerlukan konfirmasi email. Gunakan Supabase Dashboard untuk mengkonfirmasi email secara manual.',
    };

  } catch (error) {
    console.error('Unexpected error in createAdminAccount:', error);
    return { success: false, error: 'An unexpected error occurred.' };
  }
};

// Fungsi untuk memeriksa status akun admin
// Kita tidak bisa menggunakan listUsers, jadi kita coba login untuk mengecek
export const checkAdminAccount = async () => {
  try {
    const adminEmail = 'adminNitipBarang@gmail.com';
    const adminPassword = 'adminbarang';

    // Coba login untuk mengecek apakah akun ada dan aktif
    const { data, error } = await supabase.auth.signInWithPassword({
      email: adminEmail,
      password: adminPassword,
    });

    if (error) {
      if (error.message.includes('Invalid login credentials')) {
        return { success: false, error: 'Admin account does not exist or password is incorrect.' };
      }
      if (error.message.includes('Email not confirmed')) {
        return { success: false, error: 'Admin account exists but email is not confirmed.' };
      }
      return { success: false, error: error.message };
    }

    // Jika login berhasil, kita tahu akun ada dan aktif.
    // Kita juga bisa mengambil data profile
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', data.user.id)
      .single();

    return {
      success: true,
      data: {
        user: data.user,
        profile: profileError ? null : profile, // Jika error, profile null
      },
    };
  } catch (error) {
    console.error('Unexpected error in checkAdminAccount:', error);
    return { success: false, error: 'An unexpected error occurred.' };
  }
};