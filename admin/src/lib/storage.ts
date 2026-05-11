import { adminSupabase } from "./adminAuth";

export const uploadImage = async (file: File, bucket: string = "service-images") => {
  try {
    const fileExt = file.name.split(".").pop();
    const fileName = `${Date.now()}-${Math.floor(Math.random() * 1000)}.${fileExt}`;
    const filePath = `${fileName}`;

    const { error: uploadError } = await adminSupabase.storage
      .from(bucket)
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false
      });

    if (uploadError) {
      if (uploadError.message.toLowerCase().includes("bucket not found")) {
        throw new Error(`The storage bucket "${bucket}" was not found. Please create it in Supabase.`);
      }
      throw uploadError;
    }

    const { data: { publicUrl } } = adminSupabase.storage
      .from(bucket)
      .getPublicUrl(filePath);

    return publicUrl;
  } catch (err: any) {
    console.error("Upload error details:", err);
    throw err;
  }
};

export const deleteImage = async (url: string, bucket: string = "service-images") => {
  try {
    // Extract file path from public URL
    const urlParts = url.split('/');
    const filePath = urlParts[urlParts.length - 1];
    
    if (!filePath) return;

    const { error } = await adminSupabase.storage
      .from(bucket)
      .remove([filePath]);

    if (error) throw error;
  } catch (err) {
    console.error("Delete image error:", err);
  }
};
