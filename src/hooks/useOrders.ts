// src/hooks/useOrders.ts
import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useAuth } from '../contexts/AuthContext';

// Type definitions
export interface OrderItem {
  id: string;
  order_id: string;
  name: string;
  description?: string;
  category?: string;
  weight?: number;
  estimated_price?: number;
  actual_price?: number;
  item_url?: string;
  image_url?: string;
  created_at: string;
  updated_at: string;
}

export interface TripAssignment {
  id: string;
  order_id: string;
  traveler_id?: string;
  route_id?: string;
  pos_id?: string;
  status: 'assigned' | 'picked_up' | 'in_transit' | 'delivered_to_pos' | 'completed';
  commission?: number;
  pos_fee?: number;
  pickup_proof_url?: string;
  delivery_proof_url?: string;
  notes?: string;
  traveler?: {
    id: string;
    name: string;
    rating?: number;
    total_trips?: number;
  };
  pos_partner?: {
    id: string;
    pos_name: string;
    address: string;
    city: string;
  };
  created_at: string;
  updated_at: string;
}

export interface Order {
  id: string;
  customer_id: string;
  type: 'titip-beli' | 'kirim-barang';
  status: 'pending' | 'paid' | 'accepted_by_traveler' | 'being_bought' | 'in_transit' | 'arrived_at_pos' | 'ready_for_pickup' | 'completed' | 'dispute' | 'refunded';
  from_city?: string;
  to_city?: string;
  created_at: string;
  updated_at: string;
  order_items?: OrderItem[];
  trip_assignment?: TripAssignment;
  payments?: Array<{
    id: string;
    amount: number;
    status: 'pending' | 'paid' | 'released' | 'refunded';
    payment_method?: string;
    escrow_amount?: number;
    created_at: string;
  }>;
}

export interface CreateOrderData {
  type: 'titip-beli' | 'kirim-barang';
  from_city?: string;
  to_city?: string;
  items: Array<{
    name: string;
    description?: string;
    category?: string;
    weight?: number;
    estimated_price?: number;
    item_url?: string;
  }>;
  traveler_id?: string;
  pos_id?: string;
}

export interface UseOrdersReturn {
  orders: Order[];
  loading: boolean;
  error: string | null;
  fetchOrders: () => Promise<void>;
  createOrder: (data: CreateOrderData) => Promise<Order | null>;
  updateOrderStatus: (orderId: string, status: Order['status']) => Promise<boolean>;
  getOrderById: (orderId: string) => Order | null;
  refreshOrders: () => Promise<void>;
}

export const useOrders = (userId?: string): UseOrdersReturn => {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const targetUserId = userId || user?.id;

  const fetchOrders = useCallback(async () => {
    if (!targetUserId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const { data, error: fetchError } = await supabase
        .from('orders')
        .select(`
          *,
          order_items(*),
          trip_assignment(
            traveler:travelers(id, profiles(name, rating, total_trips)),
            pos_partner:pos_partners(id, pos_name, address, city)
          ),
          payments(*)
        `)
        .eq('customer_id', targetUserId)
        .order('created_at', { ascending: false });

      if (fetchError) {
        throw fetchError;
      }

      setOrders(data || []);
    } catch (err) {
      console.error('Error fetching orders:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  }, [targetUserId]);

  const createOrder = async (data: CreateOrderData): Promise<Order | null> => {
    if (!user?.id) {
      setError('User not authenticated');
      return null;
    }

    setLoading(true);
    setError(null);

    try {
      // Start a transaction by creating the order first
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          customer_id: user.id,
          type: data.type,
          from_city: data.from_city,
          to_city: data.to_city,
          status: 'pending'
        })
        .select()
        .single();

      if (orderError || !order) {
        throw orderError || new Error('Failed to create order');
      }

      // Create order items
      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(
          data.items.map(item => ({
            order_id: order.id,
            name: item.name,
            description: item.description,
            category: item.category,
            weight: item.weight,
            estimated_price: item.estimated_price,
            item_url: item.item_url
          }))
        );

      if (itemsError) {
        throw itemsError;
      }

      // Create trip assignment if traveler and pos are specified
      if (data.traveler_id && data.pos_id) {
        const { error: assignmentError } = await supabase
          .from('trip_assignments')
          .insert({
            order_id: order.id,
            traveler_id: data.traveler_id,
            pos_id: data.pos_id,
            status: 'assigned'
          });

        if (assignmentError) {
          throw assignmentError;
        }
      }

      // Create payment record
      const totalAmount = data.items.reduce((sum, item) => sum + (item.estimated_price || 0), 0);
      const { error: paymentError } = await supabase
        .from('payments')
        .insert({
          order_id: order.id,
          amount: totalAmount,
          escrow_amount: totalAmount * 0.2, // 20% for escrow (example)
          status: 'pending'
        });

      if (paymentError) {
        throw paymentError;
      }

      // Refresh orders list
      await fetchOrders();

      return order as Order;
    } catch (err) {
      console.error('Error creating order:', err);
      setError(err instanceof Error ? err.message : 'Failed to create order');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId: string, status: Order['status']): Promise<boolean> => {
    setLoading(true);
    setError(null);

    try {
      const { error } = await supabase
        .from('orders')
        .update({ 
          status,
          updated_at: new Date().toISOString()
        })
        .eq('id', orderId);

      if (error) {
        throw error;
      }

      // Update local state
      setOrders(prev => prev.map(order => 
        order.id === orderId ? { ...order, status, updated_at: new Date().toISOString() } : order
      ));

      return true;
    } catch (err) {
      console.error('Error updating order status:', err);
      setError(err instanceof Error ? err.message : 'Failed to update order status');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const getOrderById = useCallback((orderId: string): Order | null => {
    return orders.find(order => order.id === orderId) || null;
  }, [orders]);

  const refreshOrders = useCallback(async () => {
    await fetchOrders();
  }, [fetchOrders]);

  // Auto-fetch orders when component mounts or user changes
  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  return {
    orders,
    loading,
    error,
    fetchOrders,
    createOrder,
    updateOrderStatus,
    getOrderById,
    refreshOrders
  };
};