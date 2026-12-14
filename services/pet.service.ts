
import { supabase } from "@/utils/supabase";

export type CreatePetInput = {
  name: string;
  animal_type: string;
  breed: string;
  date_of_birth: string;
  gender: "male" | "female" | "unknown";
  current_weight: number;
  weight_unit?: "kg" | "lb";
  color?: string;
  microchip_number?: string;
  adoption_date?: string;
  photo_path?: string;
  identification_details?: string;
};

// Get all pets belonging to the logged-in user
export async function getPets() {
  const { data: { user }, error: authError } =
    await supabase.auth.getUser();

  if (authError) throw authError;
  if (!user) throw new Error("User is not logged in");

  const { data, error } = await supabase
    .from("pets")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data;
}

// Get one pet using its ID
export async function getPetById(petId: string) {
  const { data, error } = await supabase
    .from("pets")
    .select("*")
    .eq("id", petId)
    .single();

  if (error) throw error;
  return data;
}

// Create a new pet
export async function createPet(pet: CreatePetInput) {
  const { data: { user }, error: authError } =
    await supabase.auth.getUser();

  if (authError) throw authError;
  if (!user) throw new Error("User is not logged in");

  const { data, error } = await supabase
    .from("pets")
    .insert({
      ...pet,
      user_id: user.id,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

// Update pet details
export async function updatePet(
  petId: string,
  updates: Partial<CreatePetInput>
) {
  const { data, error } = await supabase
    .from("pets")
    .update(updates)
    .eq("id", petId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// Delete a pet
export async function deletePet(petId: string) {
  const { error } = await supabase
    .from("pets")
    .delete()
    .eq("id", petId);

  if (error) throw error;
}
