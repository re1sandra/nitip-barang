// src/services/realtimeService.ts
import { RealtimeChannel, SupabaseClient } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabaseClient';

export class RealtimeService {
  private static subscriptions: Map<string, RealtimeChannel> = new Map();
  
  // Subscribe untuk perubahan di tabel tertentu
  static subscribe(
    channelName: string,
    table: string,
    filter?: string,
    callback?: (payload: any) => void
  ): RealtimeChannel {
    // Unsubscribe existing channel if any
    if (this.subscriptions.has(channelName)) {
      supabase.removeChannel(this.subscriptions.get(channelName)!);
    }
    
    let channel = supabase.channel(channelName);
    
    if (filter) {
      channel = channel.on('postgres_changes', 
        { 
          event: 'INSERT', 
          schema: 'public', 
          table,
          filter
        }, 
        (payload) => {
          console.log(`Realtime update on ${table}:`, payload);
          callback?.(payload);
        }
      );
    } else {
      channel = channel.on('postgres_changes', 
        { 
          event: 'INSERT', 
          schema: 'public', 
          table
        }, 
        (payload) => {
          console.log(`Realtime update on ${table}:`, payload);
          callback?.(payload);
        }
      );
    }
    
    const subscription = channel.subscribe();
    this.subscriptions.set(channelName, subscription);
    
    return subscription;
  }
  
  // Unsubscribe dari channel tertentu
  static unsubscribe(channelName: string): void {
    if (this.subscriptions.has(channelName)) {
      supabase.removeChannel(this.subscriptions.get(channelName)!);
      this.subscriptions.delete(channelName);
    }
  }
  
  // Unsubscribe dari semua channel
  static unsubscribeAll(): void {
    this.subscriptions.forEach((channel) => {
      supabase.removeChannel(channel);
    });
    this.subscriptions.clear();
  }
  
  // Broadcast event ke channel tertentu (untuk trigger manual)
  static broadcast(channelName: string, event: string, payload: any): void {
    const channel = this.subscriptions.get(channelName);
    if (channel) {
      channel.send({
        type: 'broadcast',
        event,
        payload
      });
    }
  }
}