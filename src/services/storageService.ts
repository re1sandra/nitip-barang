import { supabase } from "@/lib/supabaseClient";
import { NotificationService } from "@/services/notificationService";

export const uploadQRIS = async (file: File) => {
  const bucketName = "payment-assets";
  const filePath = `qris/${file.name}`;

  try {
    const { data: buckets } = await supabase.storage.listBuckets();
    const bucketExists = buckets?.some(b => b.name === bucketName);

    if (!bucketExists) {
      NotificationService.error("Bucket Tidak Ditemukan", `Bucket "${bucketName}" belum dibuat di Supabase.`);
      console.error(`Bucket "${bucketName}" tidak ada.`);
      return null;
    }

    // Upload file
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from(bucketName)
      .upload(filePath, file, { upsert: true });

    if (uploadError) throw uploadError;

    // Ambil public URL → ambil dari data.publicUrl
    const { data } = supabase.storage.from(bucketName).getPublicUrl(filePath);
    const publicUrl: string = data.publicUrl;

    NotificationService.success("Upload Berhasil", `File ${file.name} berhasil diupload!`);
    return publicUrl;

  } catch (err: any) {
    console.error("Upload QRIS Error:", err);
    NotificationService.error("Gagal Upload File", err.message || "Terjadi kesalahan.");
    return null;
  }
};