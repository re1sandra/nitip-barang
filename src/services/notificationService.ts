// src/services/notificationService.ts
import { toast } from 'react-hot-toast';
import { supabase } from '@/lib/supabaseClient';

export class NotificationService {
  // Success notification
  static success(message: string, description?: string) {
    const fullMessage = description ? `${message}\n${description}` : message;
    toast.success(fullMessage, { duration: 4000, position: 'top-right' });
  }

  // Error notification
  static error(message: string, description?: string) {
    const fullMessage = description ? `${message}\n${description}` : message;
    toast.error(fullMessage, { duration: 5000, position: 'top-right' });
  }

  // Info notification
  static info(message: string, description?: string) {
    const fullMessage = description ? `${message}\n${description}` : message;
    toast(fullMessage, { duration: 4000, position: 'top-right', icon: 'ℹ️' });
  }

  // Loading notification
  static loading(message: string) {
    return toast.loading(message, { position: 'top-right' });
  }

  // Dismiss toast
  static dismiss(toastId?: string) {
    toast.dismiss(toastId);
  }

  /**
   * Kirim notifikasi ke user tertentu
   * Menyimpan ke tabel user_notifications
   */
  static async sendToUser(
  userId: string,
  title: string,
  message: string,
  type: 'order_update' | 'payment' | 'assignment' | 'system' = 'system',
  data?: any
) {
  try {
    const { error } = await supabase
      .from('notifications') // ✅ GANTI KE INI
      .insert({
        user_id: userId,
        title,
        message,
        type,
        data: data || null
      });

    if (error) throw error;

    console.log(`Notification sent to user ${userId}`);
  } catch (err: any) {
    console.error('Failed to send notification:', err.message);
  }
}
}