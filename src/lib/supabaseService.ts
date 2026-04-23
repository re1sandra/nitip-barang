// src/lib/supabaseService.ts
import { supabase } from './supabaseClient';
import { RealtimeChannel } from '@supabase/supabase-js';

// Tipe untuk error yang lebih spesifik
interface SupabaseError extends Error {
  code?: string;
  details?: any;
  hint?: string;
}

// Define the missing OrderWithShipment type
export interface OrderWithShipment {
  id: string;
  customer_id: string;
  traveler_id?: string;
  pos_partner_id?: string;
  service_id?: string;
  service_type: 'titip-beli' | 'send-package';
  status: 'pending' | 'paid' | 'being_bought' | 'arrived_at_pos' | 'completed' | 'cancelled';
  total_amount: number;
  service_fee?: number;
  created_at: string;
  updated_at?: string;
  completed_at?: string;
  from_city?: string;
  to_city?: string;
  item_name?: string;
  item_description?: string;
  pickup_address?: string;
  delivery_address?: string;
  // Relations
  customer?: {
    id: string;
    name: string;
    email?: string;
    photo_url?: string;
  };
  traveler?: {
  id: string;
  name?: string;
  email?: string;
  rating?: number;
  trips?: number;
  photo_url?: string;
};
  pos_partner?: {
    id: string;
    name?: string;
    user_metadata?: any;
    email?: string;
    address?: string;
    rating?: number;
    operating_hours?: string;
    photo_url?: string;
  };
  service?: {
    id: string;
    name: string;
    description?: string;
  };
  payment?: {
    id: string;
    amount: number;
    status: string;
    payment_method?: string;
    created_at: string;
  };
  // Add shipment property for OrderDetailPage
  shipment?: {
    status: string;
  };
}

// Define a type for subscription payloads
export interface SubscriptionPayload {
  eventType: 'INSERT' | 'UPDATE' | 'DELETE';
  new?: OrderWithShipment;
  old?: OrderWithShipment;
  errors?: any[];
}

// Fungsi helper untuk retry request
const retryRequest = async (fn: () => Promise<any>, maxRetries = 3) => {
  let retries = 0;
  while (retries < maxRetries) {
    try {
      return await fn();
    } catch (error) {
      retries++;
      if (retries >= maxRetries) throw error;
      console.log(`Request failed, retrying (${retries}/${maxRetries})...`);
      await new Promise(resolve => setTimeout(resolve, 1000 * retries));
    }
  }
};

// Service untuk dashboard Customer
export const CustomerDashboardService = {
  // Mendapatkan statistik customer
  async getCustomerStats(customerId: string) {
    try {
      if (!customerId) {
        throw new Error('Customer ID is required');
      }

      console.log('Fetching customer stats for:', customerId);
      
      // Mendapatkan total order/pengiriman
      const { count: totalShipments, error: totalError } = await supabase
        .from('orders')
        .select('*', { count: 'exact', head: true })
        .eq('customer_id', customerId);
      
      if (totalError) {
        console.error('Error fetching total shipments:', totalError);
        throw totalError;
      }
      
      // Mendapatkan pengiriman aktif
      const { count: activeShipments, error: activeError } = await supabase
        .from('orders')
        .select('*', { count: 'exact', head: true })
        .eq('customer_id', customerId)
        .in('status', ['paid', 'confirmed', 'picked_up', 'in_transit', 'arrived_at_pos']);
      
      if (activeError) {
        console.error('Error fetching active shipments:', activeError);
        throw activeError;
      }
      
      // Mendapatkan pengiriman selesai
      const { count: completedShipments, error: completedError } = await supabase
        .from('orders')
        .select('*', { count: 'exact', head: true })
        .eq('customer_id', customerId)
        .in('status', ['paid','completed']);
      
      if (completedError) {
        console.error('Error fetching completed shipments:', completedError);
        throw completedError;
      }
      
      // Mendapatkan total pengeluaran dari payments yang completed
      const { data: customerOrders, error: ordersError } = await supabase
        .from('orders')
        .select('id')
        .eq('customer_id', customerId);
      
      if (ordersError) {
        console.error('Error fetching customer orders:', ordersError);
        throw ordersError;
      }
      
      const orderIds = customerOrders?.map((order: any) => order.id) || [];
      
      const { data: spendingData } = await supabase
.from('orders')
.select('total_amount')
.eq('customer_id', customerId)
.in('status', [
  'paid',
  'confirmed',
  'picked_up',
  'in_transit',
  'arrived_at_pos',
  'completed'
]);

const totalSpent = spendingData?.reduce(
  (sum: number, o: any) => sum + (parseFloat(o.total_amount) || 0),
  0
) || 0;
      
      // Mendapatkan dana di escrow
      const { data: paidOrderIds, error: paidError } = await supabase
        .from('payments')
        .select('order_id')
        .eq('status', 'paid');
      
      if (paidError) {
        console.error('Error fetching paid orders:', paidError);
        throw paidError;
      }
      
      const paidOrderIdsArray = paidOrderIds?.map((p: any) => p.order_id) || [];
      
      let escrowBalance = 0;
      if (paidOrderIdsArray.length > 0) {
        const { data: escrowData, error: escrowError } = await supabase
  .from('orders')
  .select('total_amount')
  .eq('customer_id', customerId)
  .in('status', ['paid', 'confirmed', 'picked_up', 'in_transit', 'arrived_at_pos'])
  .in('id', paidOrderIdsArray);
        
        if (escrowError) {
          console.error('Error fetching escrow data:', escrowError);
          throw escrowError;
        }
        
        escrowBalance = escrowData && escrowData.length > 0
          ? escrowData.reduce(
              (total: number, item: any) => total + (parseFloat(item.total_amount) || 0), 
              0
            )
          : 0;
      }
      
      return {
        totalShipments: totalShipments || 0,
        activeShipments: activeShipments || 0,
        completedShipments: completedShipments || 0,
        totalSpent: `Rp ${totalSpent.toLocaleString('id-ID')}`,
        escrowBalance: `Rp ${escrowBalance.toLocaleString('id-ID')}`
      };
    } catch (error) {
      console.error('Error fetching customer stats:', error);
      
      if (error && typeof error === 'object' && 'code' in error) {
        const supabaseError = error as SupabaseError;
        if (supabaseError.code === 'PGRST205') {
          throw new Error(`Tabel tidak ditemukan: ${supabaseError.message}. Pastikan tabel 'orders' dan 'payments' ada di database.`);
        }
      }
      
      throw error;
    }
  },
  
  async getCustomerShipments(customerId: string, limit: number = 10) {
    try {
      if (!customerId) {
        throw new Error('Customer ID is required');
      }
        const { data, error } = await supabase
  .from('orders')
  .select(`
    id,
    customer_id,
    traveler_id,
    pos_partner_id,
    status,
    total_amount,
    created_at,
    item_name,
    customer_barcode,

    pos_partner:pos_partners(
      id,
      business_name,
      address,
      contact_phone
    ),

    payment:payments(
      id,
      order_id,
      amount,
      status,
      payment_method,
      created_at
    )
  `)
      .eq('customer_id', customerId)
      .order('created_at', { ascending: false })
      .limit(limit);

          if (error) {
            console.error('Error fetching shipments:', error);
            throw error;
          }

          if (!data) return [];

const travelerIds = data
  .map((o: any) => o.traveler_id)
  .filter(Boolean);

let travelerMap: any = {};

if (travelerIds.length > 0) {
  const { data: travelers } = await supabase
    .from('profiles')
    .select('id,name,email,photo_url')
    .in('id', travelerIds);

  travelerMap = Object.fromEntries(
    (travelers || []).map((t: any) => [t.id, t])
  );
}

return data.map((item: any) => ({
  ...item,
  customer_barcode: item.customer_barcode,
  traveler: travelerMap[item.traveler_id] || null,
  pos_partner: item.pos_partner ?? undefined,
  payment: item.payment && item.payment.length > 0
  ? item.payment.sort(
      (a: any, b: any) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    )[0]
  : undefined
}));
    } catch (error) {
      console.error('Error fetching customer shipments:', error);
      throw error;
    }
  },
  
  // Berlangganan perubahan pengiriman customer
  subscribeToCustomerShipments(customerId: string, callback: (payload: SubscriptionPayload) => void): RealtimeChannel {
    const channelName = `customer-orders-${customerId}`;
    
    const channel = supabase.channel(channelName);
    
    channel.on('postgres_changes', 
      { 
        event: '*', 
        schema: 'public', 
        table: 'orders',
        filter: `customer_id=eq.${customerId}`
      }, 
      (payload: any) => {
        const formattedPayload: SubscriptionPayload = {
          eventType: payload.eventType,
          new: payload.new as OrderWithShipment,
          old: payload.old as OrderWithShipment
        };
        callback(formattedPayload);
      }
    );
    
    return channel.subscribe();
  }
};

export const PaymentService = {
  // Membuat pembayaran baru
  async createPayment(orderId: string, amount: number, paymentMethod: string) {
    try {
      if (!orderId) {
        throw new Error('Order ID is required');
      }

      const { data, error } = await supabase
        .from('payments')
        .insert({
          order_id: orderId,
          amount,
          payment_method: paymentMethod,
          status: 'pending'
        });
      
      if (error) {
        console.error('Error creating payment:', error);
        throw error;
      }
      
      return data;
    } catch (error) {
      console.error('Error creating payment:', error);
      throw error;
    }
  },
  
  // Mengupdate status pembayaran
  async updatePaymentStatus(paymentId: string, status: string) {
    try {
      if (!paymentId) {
        throw new Error('Payment ID is required');
      }

      const { data, error } = await supabase
        .from('payments')
        .update({ 
          status,
          released_at: status === 'released'? new Date().toISOString() : null
        })
        .eq('id', paymentId);
      
      if (error) {
        console.error('Error updating payment status:', error);
        throw error;
      }
      
      return data;
    } catch (error) {
      console.error('Error updating payment status:', error);
      throw error;
    }
  },
  
  // Mendapatkan payment berdasarkan order
  async getPaymentByOrder(orderId: string) {
    try {
      if (!orderId) {
        throw new Error('Order ID is required');
      }

      const { data, error } = await supabase
        .from('payments')
        .select('*')
        .eq('order_id', orderId)
        .maybeSingle(); // Gunakan maybeSingle untuk menghindari error
      
      if (error) {
        console.error('Error fetching payment by order:', error);
        throw error;
      }
      
      return data;
    } catch (error) {
      console.error('Error fetching payment by order:', error);
      throw error;
    }
  }
};

// src/lib/supabaseService.ts
// Service untuk dashboard Pos
export const PosDashboardService = {
  // Mendapatkan statistik pos - PERBAIKI VERSI
  async getPosStats(posId: string) {
    try {
      if (!posId) {
        throw new Error('Pos ID is required');
      }

      console.log('Fetching pos stats for:', posId);
      
      // Gunakan query yang lebih sederhana untuk menghindari timeout
      const { data: serviceFeeData, error: serviceFeeError } = await supabase
        .from('orders')
        .select('service_fee')
        .eq('pos_partner_id', posId)
        .eq('status', 'paid');
      
      if (serviceFeeError) {
        console.error('Error fetching service fee data:', serviceFeeError);
        // Kembalikan nilai default jika error
        return {
          total: "Rp 0",
          thisMonth: "Rp 0",
          transactions: 0,
          pendingRelease: "Rp 0"
        };
      }
      
      const serviceFees = serviceFeeData && serviceFeeData.length > 0
        ? serviceFeeData.reduce(
            (total: number, item: any) => total + (parseFloat(item.service_fee) || 0), 
            0
          )
        : 0;
      
      // Mendapatkan komisi bulan ini
      const currentMonth = new Date().getMonth();
      const currentYear = new Date().getFullYear();
      const startDate = new Date(currentYear, currentMonth, 1).toISOString();
      const endDate = new Date(currentYear, currentMonth + 1, 1).toISOString();
      
      const { data: thisMonthData, error: thisMonthError } = await supabase
        .from('orders')
        .select('service_fee')
        .eq('pos_partner_id', posId)
        .eq('status', 'paid')
        .gte('completed_at', startDate)
        .lt('completed_at', endDate);
      
      if (thisMonthError) {
        console.error('Error fetching this month data:', thisMonthError);
        // Lanjutkan dengan nilai default
      }
      
      const thisMonth = thisMonthData && thisMonthData.length > 0
        ? thisMonthData.reduce(
            (total: number, item: any) => total + (parseFloat(item.service_fee) || 0), 
            0
          )
        : 0;
      
      // Mendapatkan total transaksi
      const { count: transactions, error: countError } = await supabase
        .from('orders')
        .select('*', { count: 'exact', head: true })
        .eq('pos_partner_id', posId)
        .eq('status', 'paid');
      
      if (countError) {
        console.error('Error fetching transaction count:', countError);
        // Lanjutkan dengan nilai default
      }
      
      // Mendapatkan dana yang menunggu cair
      const { data: pendingData, error: pendingError } = await supabase
        .from('orders')
        .select('total_amount')
        .eq('pos_partner_id', posId)
        .eq('status', 'arrived_at_pos');
      
      if (pendingError) {
        console.error('Error fetching pending data:', pendingError);
        // Lanjutkan dengan nilai default
      }
      
      const pendingRelease = pendingData && pendingData.length > 0
        ? pendingData.reduce(
            (total: number, item: any) => total + (parseFloat(item.total_amount) || 0), 
            0
          )
        : 0;
      
      return {
        total: `Rp ${(serviceFees || 0).toLocaleString('id-ID')}`,
        thisMonth: `Rp ${(thisMonth || 0).toLocaleString('id-ID')}`,
        transactions: transactions || 0,
        pendingRelease: `Rp ${(pendingRelease || 0).toLocaleString('id-ID')}`
      };
    } catch (error) {
      console.error('Error fetching pos stats:', error);
      // Kembalikan nilai default jika error
      return {
        total: "Rp 0",
        thisMonth: "Rp 0",
        transactions: 0,
        pendingRelease: "Rp 0"
      };
    }
  },
  
  // Mendapatkan barang di lokasi pos - PERBAIKI VERSI
  async getPackagesAtLocation(posId: string) {
    try {
      if (!posId) {
        throw new Error('Pos ID is required');
      }

      console.log('Fetching packages at location for:', posId);
      
      // Gunakan query yang lebih sederhana untuk menghindari timeout
      const { data, error } = await supabase
        .from('orders')
        .select(`
          id,
          customer_id,
          traveler_id,
          pos_partner_id,
          status,
          total_amount,
          created_at,
          item_name,
          customer:customer_id(name, photo_url)
        `)
        .eq('pos_partner_id', posId)
        .in('status', ['at_pos', 'ready_for_pickup', 'picked_up_by_customer'])
        .order('created_at', { ascending: false })
        .limit(10); // Batasi jumlah hasil untuk menghindari timeout
      
      if (error) {
        console.error('Error fetching packages at location:', error);
        // Kembalikan array kosong jika error
        return [];
      }
      
      // Enrich data dengan informasi traveler jika diperlukan
      if (data && data.length > 0) {
        const enrichedData = await Promise.all(
          data.map(async (order: any) => {
            let enrichedOrder: any = { ...order };
            
            // Coba ambil data traveler jika ada
            if (order.traveler_id) {
              try {
                const { data: travelerProfile } = await supabase
                  .from('profiles')
                  .select('id, name, email, photo_url')
                  .eq('id', order.traveler_id)
                  .single();
                
                if (travelerProfile) {
                  enrichedOrder.traveler = travelerProfile;
                } else {
                  enrichedOrder.traveler = { id: order.traveler_id, name: 'Traveler' };
                }
              } catch (err) {
                console.log('Error fetching traveler profile:', err);
                enrichedOrder.traveler = { id: order.traveler_id, name: 'Traveler' };
              }
            }
            
            // Coba ambil data payment
            try {
              const { data: paymentData } = await supabase
                .from('payments')
                .select('*')
                .eq('order_id', order.id)
                .maybeSingle();
              
              if (paymentData) {
                enrichedOrder.payment = paymentData;
              }
            } catch (err) {
              console.log('Error fetching payment:', err);
            }
            
            return enrichedOrder;
          })
        );
        
        return enrichedData;
      }
      
      return data || [];
    } catch (error) {
      console.error('Error fetching packages at location:', error);
      // Kembalikan array kosong jika error
      return [];
    }
  },
  
  // Berlangganan perubahan barang di lokasi
  subscribeToPackagesAtLocation(posId: string, callback: (payload: SubscriptionPayload) => void): RealtimeChannel {
    const channelName = `pos-packages-${posId}`;
    
    const channel = supabase.channel(channelName);
    
    channel.on('postgres_changes', 
      { 
        event: '*', 
        schema: 'public', 
        table: 'orders',
        filter: `pos_partner_id=eq.${posId}`
      }, 
      (payload: any) => {
        const formattedPayload: SubscriptionPayload = {
          eventType: payload.eventType,
          new: payload.new as OrderWithShipment,
          old: payload.old as OrderWithShipment
        };
        callback(formattedPayload);
      }
    );
    
    return channel.subscribe();
  }
};

// Service untuk dashboard Traveler
// src/lib/supabaseService.ts
export const TravelerDashboardService = {
  async getTravelerStats(travelerId: string) {
    if (!travelerId) return { total: "Rp 0", thisMonth: "Rp 0", pending: "Rp 0", completedTrips: 0 };

    try {
      // Ambil semua order traveler, termasuk service_fee null
      const { data: orders, error } = await supabase
        .from('orders')
        .select('service_fee, total_amount, status, created_at, updated_at, completed_at')
        .eq('traveler_id', travelerId);

      if (error) {
        console.error('Error fetching orders for traveler stats:', error);
        return { total: "Rp 0", thisMonth: "Rp 0", pending: "Rp 0", completedTrips: 0 };
      }

      if (!orders || orders.length === 0)
        return { total: "Rp 0", thisMonth: "Rp 0", pending: "Rp 0", completedTrips: 0 };

      const now = new Date();
      const currentMonth = now.getMonth();
      const currentYear = now.getFullYear();

      // Hitung semua total langsung
      const total = orders.reduce(
        (sum, o) => sum + (parseFloat(o.service_fee ?? o.total_amount ?? 0)),
        0
      );

      // Hitung thisMonth dengan fallback tanggal
      const thisMonth = orders
        .filter(o => {
          const dateStr = o.completed_at ?? o.updated_at ?? o.created_at;
          if (!dateStr) return false;
          const date = new Date(dateStr);
          return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
        })
        .reduce((sum, o) => sum + (parseFloat(o.service_fee ?? o.total_amount ?? 0)), 0);

      // Pending: status yang menunggu / belum completed
      const pendingStatuses = ['pending', 'pending_payment', 'confirmed', 'picked_up', 'in_transit', 'arrived_at_pos'];
      const pending = orders
        .filter(o => pendingStatuses.includes(o.status))
        .reduce((sum, o) => sum + (parseFloat(o.service_fee ?? o.total_amount ?? 0)), 0);

      // Completed trips
      const completedTrips = orders.filter(o => o.status === 'completed').length;

      return {
        total: `Rp ${total.toLocaleString('id-ID')}`,
        thisMonth: `Rp ${thisMonth.toLocaleString('id-ID')}`,
        pending: `Rp ${pending.toLocaleString('id-ID')}`,
        completedTrips
      };
    } catch (error) {
      console.error('Error calculating traveler stats:', error);
      return { total: "Rp 0", thisMonth: "Rp 0", pending: "Rp 0", completedTrips: 0 };
    }
  },

  // Mendapatkan tugas yang tersedia untuk traveler - FIXED VERSION
  async getAvailableJobs(travelerId: string) {
    try {
      console.log('Fetching available jobs for traveler:', travelerId);
      
      // Query tanpa from_city dan to_city
      const { data, error } = await supabase
        .from('orders')
        .select(`
          id,
          customer_id,
          total_amount,
          item_name,
          status,
          customer:customer_id(name, photo_url)
        `)
        .eq('status', 'pending');
      
      if (error) {
        console.error('Error fetching available jobs:', error);
        // Kembalikan array kosong jika error
        return [];
      }
      
      return data || [];
    } catch (error) {
      console.error('Error fetching available jobs:', error);
      // Kembalikan array kosong jika error
      return [];
    }
  },
  
  // Mendapatkan perjalanan aktif traveler - FIXED VERSION
  async getActiveTrips(travelerId: string) {
    try {
      if (!travelerId) {
        throw new Error('Traveler ID is required');
      }

      console.log('Fetching active trips for traveler:', travelerId);
      
      // Query tanpa from_city dan to_city
      const { data, error } = await supabase
        .from('orders')
        .select(`
          id,
          customer_id,
          traveler_id,
          pos_partner_id,
          status,
          total_amount,
          created_at,
          item_name,
          customer:customer_id(name, photo_url)
        `)
        .eq('traveler_id', travelerId)
        .in('status', ['confirmed', 'picked_up', 'in_transit', 'arrived_at_pos'])
        .order('created_at', { ascending: false });
      
      if (error) {
        console.error('Error fetching active trips:', error);
        // Kembalikan array kosong jika error
        return [];
      }
      
      // Enrich data dengan informasi pos_partner jika diperlukan
      if (data && data.length > 0) {
        const enrichedData = await Promise.all(
          data.map(async (order: any) => {
            let enrichedOrder: any = { ...order };
            
            if (order.pos_partner_id) {
              try {
                const { data: posPartnerData } = await supabase
                  .from('profiles')
                  .select('id, name, email, photo_url')
                  .eq('id', order.pos_partner_id)
                  .single();
                
                enrichedOrder.pos_partner = posPartnerData || {
                  id: order.pos_partner_id,
                  name: 'Mitra Pos'
                };
              } catch (posError) {
                console.log('Error fetching pos partner:', posError);
                enrichedOrder.pos_partner = {
                  id: order.pos_partner_id,
                  name: 'Mitra Pos'
                };
              }
            }
            
            return enrichedOrder;
          })
        );
        
        return enrichedData;
      }
      
      return data || [];
    } catch (error) {
      console.error('Error fetching active trips:', error);
      // Kembalikan array kosong jika error
      return [];
    }
  },
  
  // Berlangganan perubahan tugas dan perjalanan
  subscribeToTravelerJobs(travelerId: string, callback: (payload: SubscriptionPayload) => void): RealtimeChannel {
    const channelName = `traveler-jobs-${travelerId}`;
    
    const channel = supabase.channel(channelName);
    
    channel.on('postgres_changes', 
      { 
        event: '*', 
        schema: 'public', 
        table: 'orders',
        filter: `traveler_id=eq.${travelerId}`
      }, 
      (payload: any) => {
        const formattedPayload: SubscriptionPayload = {
          eventType: payload.eventType,
          new: payload.new as OrderWithShipment,
          old: payload.old as OrderWithShipment
        };
        callback(formattedPayload);
      }
    );
    
    return channel.subscribe();
  }
};

// Fungsi utilitas untuk memeriksa keberadaan tabel
export const checkTableExists = async (tableName: string): Promise<boolean> => {
  try {
    if (!tableName) {
      throw new Error('Table name is required');
    }

    const { data, error } = await supabase
      .from(tableName)
      .select('*')
      .limit(1);
    
    if (error) {
      console.error(`Error checking table ${tableName}:`, error);
      return false;
    }
    
    return true;
  } catch (error) {
    console.error(`Unexpected error checking table ${tableName}:`, error);
    return false;
  }
};

// Fungsi untuk mendapatkan struktur tabel
export const getTableStructure = async (tableName: string) => {
  try {
    if (!tableName) {
      throw new Error('Table name is required');
    }

    const { data, error } = await supabase
      .from(tableName)
      .select('*')
      .limit(1);
    
    if (error) {
      console.error(`Error getting table structure for ${tableName}:`, error);
      return null;
    }
    
    if (data && data.length > 0) {
      return Object.keys(data[0]);
    }
    
    return [];
  } catch (error) {
    console.error(`Unexpected error getting table structure for ${tableName}:`, error);
    return null;
  }
};

// Fungsi helper untuk type checking error
const isSupabaseError = (error: unknown): error is SupabaseError => {
  return error !== null && 
         typeof error === 'object' && 
         'message' in error &&
         ('code' in error || 'details' in error);
};

// Fungsi getOrderDetail - FIXED VERSION
export const getOrderDetail = async (orderId: string): Promise<OrderWithShipment> => {
  try {
    if (!orderId) {
      throw new Error('Order ID is required');
    }

    console.log('Fetching order detail for:', orderId);
    
    // Query tanpa from_city dan to_city
    const { data, error } = await supabase
      .from('orders')
      .select(`
        id,
        customer_id,
        traveler_id,
        pos_partner_id,
        service_id,
        service_type,
        status,
        total_amount,
        service_fee,
        created_at,
        updated_at,
        completed_at,
        item_name,
        item_description,
        pickup_address,
        delivery_address,
        customer:customer_id(id, name, email, photo_url),
        service:service_id(name, description)
      `)
      .eq('id', orderId)
      .single();
    
    if (error) {
      console.error('Error fetching order detail:', error);
      throw error;
    }
    
    // Get traveler info separately
    let travelerData = null;
    if (data.traveler_id) {
      try {
        const { data: travData } = await supabase
          .from('profiles')
          .select('id, name, email, photo_url')
          .eq('id', data.traveler_id)
          .single();
        
        travelerData = travData;
      } catch (travelerError) {
        console.log('Error fetching traveler:', travelerError);
      }
    }
    
    // Get pos_partner info separately
    let posPartnerData = null;
    if (data.pos_partner_id) {
      try {
        const { data: posData } = await supabase
          .from('profiles')
          .select('id, name, email, photo_url')
          .eq('id', data.pos_partner_id)
          .single();
        
        posPartnerData = posData;
      } catch (posError) {
        console.log('Error fetching pos partner:', posError);
      }
    }
    
    // Get payment info separately
    let paymentData = null;
    try {
      const { data: payData } = await supabase
        .from('payments')
        .select('*')
        .eq('order_id', orderId)
        .maybeSingle(); // Gunakan maybeSingle untuk menghindari error
      
      paymentData = payData;
    } catch (paymentError) {
      console.log('Error fetching payment:', paymentError);
    }
    
    // Create processed data with proper typing
    const processedData: OrderWithShipment = {
      id: data.id,
      customer_id: data.customer_id,
      traveler_id: data.traveler_id,
      pos_partner_id: data.pos_partner_id,
      service_id: data.service_id,
      service_type: data.service_type,
      status: data.status,
      total_amount: data.total_amount,
      service_fee: data.service_fee,
      created_at: data.created_at,
      updated_at: data.updated_at,
      completed_at: data.completed_at,
      // from_city dan to_city tidak disertakan karena tidak ada di database
      item_name: data.item_name,
      item_description: data.item_description,
      pickup_address: data.pickup_address,
      delivery_address: data.delivery_address,
      customer: data.customer as any,
      traveler: travelerData as any,
      pos_partner: posPartnerData as any,
      service: data.service as any,
      payment: paymentData as any,
      shipment: {
        status: data.status === 'arrived_at_pos' ? 'at_pos' : 
               data.status === 'completed' ? 'completed' : 
               data.status === 'paid' ? 'confirmed' : 
               'pending'
      }
    };
    
    return processedData;
  } catch (error) {
    console.error('Error fetching order detail:', error);
    throw error;
  }
};