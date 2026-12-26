import type {
  CreateVaccinationInput,
  UpdateVaccinationInput,
  Vaccination,
} from '@/types/vaccination';
import { supabase } from '@/utils/supabase';

async function getAuthenticatedUserId(): Promise<string> {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError) throw authError;
  if (!user) throw new Error('User is not logged in');

  return user.id;
}

async function assertPetOwnedByUser(petId: string): Promise<void> {
  const userId = await getAuthenticatedUserId();

  const { data, error } = await supabase
    .from('pets')
    .select('id')
    .eq('id', petId)
    .eq('user_id', userId)
    .maybeSingle();

  if (error) throw error;
  if (!data) {
    throw new Error('Pet not found or access denied');
  }
}

// Get all vaccination records for an owned pet
export async function getVaccinations(petId: string): Promise<Vaccination[]> {
  await assertPetOwnedByUser(petId);

  const { data, error } = await supabase
    .from('vaccinations')
    .select('*')
    .eq('pet_id', petId)
    .order('vaccination_date', { ascending: false });

  if (error) throw error;
  return (data ?? []) as Vaccination[];
}

// Get one vaccination record (returns null if missing or unauthorized)
export async function getVaccinationById(
  vaccinationId: string
): Promise<Vaccination | null> {
  await getAuthenticatedUserId();

  const { data, error } = await supabase
    .from('vaccinations')
    .select('*')
    .eq('id', vaccinationId)
    .maybeSingle();

  if (error) throw error;
  return (data as Vaccination | null) ?? null;
}

// Add a vaccination record for an owned pet
export async function createVaccination(
  vaccination: CreateVaccinationInput
): Promise<Vaccination> {
  await assertPetOwnedByUser(vaccination.pet_id);

  const { data, error } = await supabase
    .from('vaccinations')
    .insert(vaccination)
    .select()
    .single();

  if (error) throw error;
  return data as Vaccination;
}

// Update a vaccination record (returns null if missing or unauthorized)
export async function updateVaccination(
  vaccinationId: string,
  updates: UpdateVaccinationInput
): Promise<Vaccination | null> {
  await getAuthenticatedUserId();

  const { data, error } = await supabase
    .from('vaccinations')
    .update(updates)
    .eq('id', vaccinationId)
    .select()
    .maybeSingle();

  if (error) throw error;
  return (data as Vaccination | null) ?? null;
}

// Delete a vaccination record
export async function deleteVaccination(vaccinationId: string): Promise<void> {
  await getAuthenticatedUserId();

  const { data, error } = await supabase
    .from('vaccinations')
    .delete()
    .eq('id', vaccinationId)
    .select('id')
    .maybeSingle();

  if (error) throw error;
  if (!data) {
    throw new Error('Vaccination record not found');
  }
}
