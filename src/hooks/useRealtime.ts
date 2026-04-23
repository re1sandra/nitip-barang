// src/hooks/useRealtime.ts
import { useEffect, useRef, useCallback, useState } from 'react'; // Tambahkan useState
import { supabase } from '@/lib/supabaseClient';
import { RealtimeChannel, RealtimePostgresChangesPayload } from '@supabase/supabase-js';

export type RealtimeEvent = 'INSERT' | 'UPDATE' | 'DELETE';

// Perbaiki generic type untuk RealtimePostgresChangesPayload
// Add the constraint to T: extends { [key: string]: any }
export interface RealtimeSubscription<T extends { [key: string]: any } = any> {
  table: string;
  filter?: string;
  event?: RealtimeEvent[];
  callback: (payload: RealtimePostgresChangesPayload<T>) => void;
}

export interface UseRealtimeReturn {
  subscribe: (subscriptions: RealtimeSubscription[]) => void;
  unsubscribe: () => void;
  isConnected: boolean;
}

export const useRealtime = (): UseRealtimeReturn => {
  const channelsRef = useRef<Map<string, RealtimeChannel>>(new Map());
  const [isConnected, setIsConnected] = useState(false);

  const subscribe = useCallback((subscriptions: RealtimeSubscription[]) => {
    // Unsubscribe from existing channels first
    unsubscribe();

    subscriptions.forEach((subscription, index) => {
      const channelName = `realtime_${subscription.table}_${index}`;
      
      let channel = supabase.channel(channelName);

      // Build the subscription
      const config: any = {
        event: subscription.event || '*',
        schema: 'public',
        table: subscription.table
      };

      if (subscription.filter) {
        config.filter = subscription.filter;
      }

      channel = channel.on('postgres_changes', config, subscription.callback);

      // Subscribe to the channel
      channel.subscribe((status) => {
        console.log(`Realtime subscription status for ${channelName}:`, status);
        if (status === 'SUBSCRIBED') {
          setIsConnected(true);
        } else if (status === 'CLOSED') {
          setIsConnected(false);
        }
      });

      channelsRef.current.set(channelName, channel);
    });
  }, []);

  const unsubscribe = useCallback(() => {
    channelsRef.current.forEach((channel, channelName) => {
      supabase.removeChannel(channel);
      console.log(`Unsubscribed from ${channelName}`);
    });
    channelsRef.current.clear();
    setIsConnected(false);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      unsubscribe();
    };
  }, [unsubscribe]);

  return {
    subscribe,
    unsubscribe,
    isConnected
  };
};

// Specialized hooks for specific use cases
export const useOrdersRealtime = (userId: string, onOrderChange: () => void) => {
  const { subscribe, unsubscribe } = useRealtime();

  useEffect(() => {
    const subscriptions: RealtimeSubscription[] = [
      {
        table: 'orders',
        filter: `customer_id=eq.${userId}`,
        event: ['INSERT', 'UPDATE', 'DELETE'],
        callback: (payload) => {
          console.log('Order change:', payload);
          onOrderChange();
        }
      },
      {
        table: 'order_items',
        event: ['INSERT', 'UPDATE', 'DELETE'],
        callback: (payload) => {
          console.log('Order item change:', payload);
          onOrderChange();
        }
      },
      {
        table: 'trip_assignments',
        event: ['INSERT', 'UPDATE', 'DELETE'],
        callback: (payload) => {
          console.log('Trip assignment change:', payload);
          onOrderChange();
        }
      },
      {
        table: 'payments',
        event: ['INSERT', 'UPDATE', 'DELETE'],
        callback: (payload) => {
          console.log('Payment change:', payload);
          onOrderChange();
        }
      }
    ];

    subscribe(subscriptions);

    return () => {
      unsubscribe();
    };
  }, [userId, onOrderChange, subscribe, unsubscribe]);
};

export const useNotificationsRealtime = (userId: string, onNotification: (notification: any) => void) => {
  const { subscribe, unsubscribe } = useRealtime();

  useEffect(() => {
    const subscriptions: RealtimeSubscription[] = [
      {
        table: 'notifications',
        filter: `user_id=eq.${userId}`,
        event: ['INSERT'],
        callback: (payload) => {
          console.log('New notification:', payload);
          if (payload.new) {
            onNotification(payload.new);
          }
        }
      }
    ];

    subscribe(subscriptions);

    return () => {
      unsubscribe();
    };
  }, [userId, onNotification, subscribe, unsubscribe]);
};

export const useTravelerTripsRealtime = (travelerId: string, onTripChange: () => void) => {
  const { subscribe, unsubscribe } = useRealtime();

  useEffect(() => {
    const subscriptions: RealtimeSubscription[] = [
      {
        table: 'trip_assignments',
        filter: `traveler_id=eq.${travelerId}`,
        event: ['INSERT', 'UPDATE', 'DELETE'],
        callback: (payload) => {
          console.log('Trip assignment change for traveler:', payload);
          onTripChange();
        }
      },
      {
        table: 'orders',
        event: ['UPDATE'],
        callback: (payload) => {
          console.log('Order status change:', payload);
          onTripChange();
        }
      }
    ];

    subscribe(subscriptions);

    return () => {
      unsubscribe();
    };
  }, [travelerId, onTripChange, subscribe, unsubscribe]);
};