// src/services/TravelerService.ts
import { supabase } from '@/lib/supabaseClient';

export interface Traveler {
  id: string;
  user_id?: string;
  name: string;
  email: string;
  rating?: number;
  trips?: number;
  photo_url?: string;
  is_verified?: boolean;
  is_active?: boolean;
  bio?: string;
  phone?: string;
  address?: string;
  city?: string;
  postal_code?: string;
  date_of_birth?: string;
  // Tambahkan field untuk jadwal perjalanan
  route?: string;
  date?: string;
  capacity?: number;
  available?: number;
  created_at?: string;
}

export const TravelerService = {
  // Di TravelerService.ts
async getAllTravelers(): Promise<Traveler[]> {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('role', 'traveler')
.eq('is_verified', true) // 🔥 FILTER DI SINI
      .order('rating', { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching travelers:', error);
    return [];
  }
},

// Tambahkan jadwal perjalanan baru
async addTripSchedule(
  travelerId: string,
  data: {
    route: string;
    date: string;
    capacity: number;
    available: number;
  }
) {
  try {
    // split "Jakarta → Surabaya"
    const parts = data.route.split("→");

    if (parts.length !== 2) {
      throw new Error("Format rute harus: Kota A → Kota B");
    }

    const from_city = parts[0].trim();
    const to_city = parts[1].trim();

    const { error } = await supabase
      .from("traveler_routes")
      .insert({
        traveler_id: travelerId,
        from_city,
        to_city,
        travel_date: data.date,
        capacity: data.capacity,
        available_capacity: data.available
      });

    if (error) throw error;

  } catch (error) {
    console.error("Error adding trip schedule:", error);
    throw error;
  }
},

  async getTravelerById(id: string): Promise<Traveler | null> {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', id) // Cari berdasarkan user_id
        .single();

      if (error) {
        console.error('Error fetching traveler by ID:', error);
        return null;
      }

      return {
        ...data,
      };
    } catch (error) {
      console.error('Error in getTravelerById:', error);
      return null;
    }
  },

  // Update data traveler (termasuk jadwal)
  async updateTraveler(id: string, updateData: Partial<Traveler>): Promise<Traveler> {
    try {
      // Hapus field id dari updateData jika ada
      const { id: _, ...dataToUpdate } = updateData;
      
      const { data, error } = await supabase
        .from('profiles')
        .update(dataToUpdate)
        .eq('id', id) // Update berdasarkan user_id
        .select()
        .single();

      if (error) {
        console.error('Error updating traveler:', error);
        throw error;
      }

        return data; // ✅ jangan override id lagi
  } catch (error) {
    console.error('Error in updateTraveler:', error);
    throw error;
  }
},

  // Subscribe ke perubahan data traveler (real-time)
  subscribeToTravelers(callback: (payload: any) => void) {
    return supabase
      .channel('travelers-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'profiles' },
        (payload: any) => {
          // Type assertion untuk memastikan payload.new memiliki property role
          const newPayload = payload.new as { role?: string };
          if (newPayload.role === 'traveler') {
            callback(payload);
          }
        }
      )
      .subscribe();
  },

  // Tambahkan jadwal perjalanan baru


  // Ambil jadwal perjalanan traveler
  async getTravelerRoutes(travelerId?: string) {
  try {
    let query = supabase
      .from('traveler_routes') // ✅ ganti table
      .select('*')
      .order('travel_date', { ascending: true });

    if (travelerId) {
      query = query.eq('traveler_id', travelerId);
    }

    const { data, error } = await query;

    if (error) throw error;

    return data || [];
  } catch (error) {
    console.error('Error fetching traveler routes:', error);
    return [];
  }
}
};