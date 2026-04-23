// src/services/TravelerRouteService.ts
import { supabase } from '@/lib/supabaseClient';

export interface TravelerRoute {
  id: string;
  traveler_id: string;
  from_city: string;
  to_city: string;
  from_province?: string;
  to_province?: string;
  travel_date: string;
  estimated_arrival_date?: string;
  status: 'active' | 'completed' | 'cancelled';
  price?: number;
  capacity_kg?: number;
  available_kg?: number;
  notes?: string;

  // 🔥 TAMBAHKAN INI
  vehicle_type?: string;

  created_at?: string;
  updated_at?: string;
}

export interface TravelerSchedule {
  id: string;
  traveler_id: string;
  route_id: string;
  travel_date: string;
  status: 'available' | 'booked' | 'completed' | 'cancelled';
  created_at?: string;
  updated_at?: string;
}

export const TravelerRouteService = {
  // Ambil semua rute
async getAllRoutes(): Promise<TravelerRoute[]> {
  try {
    const { data, error } = await supabase
      .from('traveler_routes')
      .select('*')
      .eq('status', 'active')  // Hanya rute aktif
      .gt('capacity_kg', 0)    // Kapasitas > 0
      .order('travel_date', { ascending: true });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching routes:', error);
    return [];
  }
},


  // Ambil rute berdasarkan traveler
  async getRoutesByTraveler(travelerId: string): Promise<TravelerRoute[]> {
    try {
      const { data, error } = await supabase
        .from('traveler_routes')
        .select('*')
        .eq('traveler_id', travelerId)
        .order('travel_date', { ascending: true });

      if (error) {
        console.error('Error fetching routes by traveler:', error);
        throw error;
      }

      return data || [];
    } catch (error) {
      console.error('Error in getRoutesByTraveler:', error);
      return [];
    }
  },

  // Ambil rute berdasarkan ID
  async getRouteById(id: string): Promise<TravelerRoute | null> {
    try {
      const { data, error } = await supabase
        .from('traveler_routes')
        .select('*')
        .eq('id', id)
        .single();

      if (error) {
        console.error('Error fetching route by ID:', error);
        if (error.code === 'PGRST116') {
          return null; // No rows returned
        }
        throw error;
      }

      return data;
    } catch (error) {
      console.error('Error in getRouteById:', error);
      return null;
    }
  },

  // Tambah rute baru
async addRoute(routeData: {
  traveler_id: string;
  from_city: string;
  to_city: string;
  from_province?: string;
  to_province?: string;
  travel_date: string;
  estimated_arrival_date?: string;
  price?: number;
  capacity_kg: number;
  notes?: string;
  vehicle_type?: string; // 🔥 TAMBAHKAN
}): Promise<TravelerRoute> {
  try {
    if (!routeData.capacity_kg || routeData.capacity_kg <= 0) {
      throw new Error("Capacity harus lebih dari 0");
    }

    const capacity = Number(routeData.capacity_kg);

    const { data, error } = await supabase
      .from('traveler_routes')
      .insert({
        traveler_id: routeData.traveler_id,
        from_city: routeData.from_city,
        to_city: routeData.to_city,
        from_province: routeData.from_province || null,
        to_province: routeData.to_province || null,
        travel_date: routeData.travel_date,
        estimated_arrival_date: routeData.estimated_arrival_date || null,
        price: Number(routeData.price) || 0,
        capacity_kg: capacity,
        available_kg: capacity,
        notes: routeData.notes || null,
        vehicle_type: routeData.vehicle_type || 'motor',
        status: 'active',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) throw error;

    return data;
  } catch (error) {
    console.error('Error adding route:', error);
    throw error;
  }
},


  // Update rute
  async updateRoute(id: string, updateData: Partial<TravelerRoute>): Promise<TravelerRoute> {
  try {
    const safeUpdate = {
      ...updateData,
      updated_at: new Date().toISOString()
    };

    // Jangan pernah set capacity jadi 0
    if (safeUpdate.capacity_kg !== undefined && safeUpdate.capacity_kg <= 0) {
      delete safeUpdate.capacity_kg;
    }

    if (safeUpdate.available_kg !== undefined && safeUpdate.available_kg < 0) {
      delete safeUpdate.available_kg;
    }

    const { data, error } = await supabase
      .from('traveler_routes')
      .update(safeUpdate)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    return data;
  } catch (error) {
    console.error('Error updating route:', error);
    throw error;
  }
},


  // Hapus rute
  async deleteRoute(id: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('traveler_routes')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('Error deleting route:', error);
        throw error;
      }
    } catch (error) {
      console.error('Error in deleteRoute:', error);
      throw error;
    }
  },

  // Cari rute berdasarkan kota asal dan tujuan
  async searchRoutes(fromCity: string, toCity: string, date?: string): Promise<TravelerRoute[]> {
    try {
      let query = supabase
  .from('traveler_routes')
  .select('*')
  .eq('from_city', fromCity)
  .eq('to_city', toCity)
  .eq('status', 'active')
  .gt('capacity_kg', 0);


      if (date) {
        query = query.gte('travel_date', date)
                  .lte('travel_date', new Date(new Date(date).getTime() + 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
      }

      const { data, error } = await query.order('travel_date', { ascending: true });

      if (error) {
        console.error('Error searching routes:', error);
        throw error;
      }

      return data || [];
    } catch (error) {
      console.error('Error in searchRoutes:', error);
      return [];
    }
  },

  // Ambil jadwal perjalanan
  async getSchedules(routeId?: string): Promise<TravelerSchedule[]> {
    try {
      let query = supabase
        .from('traveler_schedule')
        .select('*');

      if (routeId) {
        query = query.eq('route_id', routeId);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error fetching schedules:', error);
        throw error;
      }

      return data || [];
    } catch (error) {
      console.error('Error in getSchedules:', error);
      return [];
    }
  },

  // Ambil jadwal berdasarkan traveler
  async getSchedulesByTraveler(travelerId: string): Promise<TravelerSchedule[]> {
    try {
      const { data, error } = await supabase
        .from('traveler_schedule')
        .select('*')
        .eq('traveler_id', travelerId)
        .order('travel_date', { ascending: true });

      if (error) {
        console.error('Error fetching schedules by traveler:', error);
        throw error;
      }

      return data || [];
    } catch (error) {
      console.error('Error in getSchedulesByTraveler:', error);
      return [];
    }
  },

  // Tambah jadwal perjalanan
  async addSchedule(scheduleData: Omit<TravelerSchedule, 'id' | 'created_at' | 'updated_at'>): Promise<TravelerSchedule> {
    try {
      const { data, error } = await supabase
        .from('traveler_schedule')
        .insert(scheduleData)
        .select()
        .single();

      if (error) {
        console.error('Error adding schedule:', error);
        throw error;
      }

      return data;
    } catch (error) {
      console.error('Error in addSchedule:', error);
      throw error;
    }
  },

  // Update jadwal perjalanan
  async updateSchedule(id: string, updateData: Partial<TravelerSchedule>): Promise<TravelerSchedule> {
    try {
      const { data, error } = await supabase
        .from('traveler_schedule')
        .update(updateData)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        console.error('Error updating schedule:', error);
        throw error;
      }

      return data;
    } catch (error) {
      console.error('Error in updateSchedule:', error);
      throw error;
    }
  },

  // Hapus jadwal perjalanan
  async deleteSchedule(id: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('traveler_schedule')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('Error deleting schedule:', error);
        throw error;
      }
    } catch (error) {
      console.error('Error in deleteSchedule:', error);
      throw error;
    }
  },

  // Subscribe ke perubahan rute (real-time)
  subscribeToRoutes(callback: (payload: any) => void) {
    return supabase
      .channel('traveler-routes-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'traveler_routes' },
        callback
      )
      .subscribe();
  },

  // Subscribe ke perubahan jadwal (real-time)
  subscribeToSchedules(callback: (payload: any) => void) {
    return supabase
      .channel('traveler-schedules-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'traveler_schedule' },
        callback
      )
      .subscribe();
  },

  // Unsubscribe dari channel
  unsubscribe(channel: any) {
    return supabase.removeChannel(channel);
  }
};