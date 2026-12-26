import { ensureUserProfile } from '@/services/auth.service';
import { deletePetPhoto } from '@/services/storage.service';
import type { CreatePetInput, Pet, UpdatePetInput } from '@/types/pet';
import { supabase } from '@/utils/supabase';

async function getAuthenticatedUser() {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError) throw authError;
  if (!user) throw new Error('User is not logged in');

  return user;
}

async function getAuthenticatedUserId(): Promise<string> {
  const user = await getAuthenticatedUser();
  return user.id;
}

// Get all pets belonging to the logged-in user
export async function getPets(): Promise<Pet[]> {
  const userId = await getAuthenticatedUserId();

  const { data, error } = await supabase
    .from('pets')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as Pet[];
}

// Get one pet owned by the logged-in user using its ID
export async function getPetById(petId: string): Promise<Pet | null> {
  const userId = await getAuthenticatedUserId();

  const { data, error } = await supabase
    .from('pets')
    .select('*')
    .eq('id', petId)
    .eq('user_id', userId)
    .maybeSingle();

  if (error) throw error;
  return (data as Pet | null) ?? null;
}

// Create a new pet for the logged-in user
export async function createPet(pet: CreatePetInput): Promise<Pet> {
  const user = await getAuthenticatedUser();
  await ensureUserProfile(user);

  const { data, error } = await supabase
    .from('pets')
    .insert({
      ...pet,
      user_id: user.id,
    })
    .select()
    .single();

  if (error) throw error;
  return data as Pet;
}

// Update pet details for a pet owned by the logged-in user
export async function updatePet(
  petId: string,
  updates: UpdatePetInput
): Promise<Pet | null> {
  const userId = await getAuthenticatedUserId();

  const { data, error } = await supabase
    .from('pets')
    .update(updates)
    .eq('id', petId)
    .eq('user_id', userId)
    .select()
    .maybeSingle();

  if (error) throw error;
  return (data as Pet | null) ?? null;
}

// Delete a pet owned by the logged-in user and its stored photo if present
export async function deletePet(petId: string): Promise<void> {
  const userId = await getAuthenticatedUserId();

  const { data: existingPet, error: fetchError } = await supabase
    .from('pets')
    .select('id, photo_path')
    .eq('id', petId)
    .eq('user_id', userId)
    .maybeSingle();

  if (fetchError) throw fetchError;
  if (!existingPet) {
    throw new Error('Pet not found');
  }

  const { error: deleteError } = await supabase
    .from('pets')
    .delete()
    .eq('id', petId)
    .eq('user_id', userId);

  if (deleteError) throw deleteError;

  if (existingPet.photo_path) {
    try {
      await deletePetPhoto(existingPet.photo_path);
    } catch (storageError) {
      const message =
        storageError instanceof Error ? storageError.message : String(storageError);
      throw new Error(
        `Pet record was deleted, but deleting the pet photo failed: ${message}`
      );
    }
  }
}
