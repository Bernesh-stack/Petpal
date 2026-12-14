
import { supabase } from "@/utils/supabase";

const BUCKET_NAME = "Pet-photos";

export async function uploadPetPhoto(
  userId: string,
  petId: string,
  imageUri: string
) {
  try {
    const response = await fetch(imageUri);
    const blob = await response.blob();

    const filePath = `${userId}/${petId}.jpg`;

    const { data, error } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(filePath, blob, {
        contentType: "image/jpeg",
        upsert: true,
      });

    if (error) {
      throw error;
    }

    return data.path;
  } catch (error) {
    console.error("Pet photo upload failed:", error);
    throw error;
  }
}

export async function getPetPhotoUrl(filePath: string) {
  const { data, error } = await supabase.storage
    .from(BUCKET_NAME)
    .createSignedUrl(filePath, 60 * 60);

  if (error) {
    throw error;
  }

  return data.signedUrl;
}

export async function deletePetPhoto(filePath: string) {
  const { error } = await supabase.storage
    .from(BUCKET_NAME)
    .remove([filePath]);

  if (error) {
    throw error;
  }
}
