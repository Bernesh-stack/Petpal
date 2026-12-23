
import { supabase} from '@/utils/supabase';
import type {
  Vaccination,
  CreateVaccinationInput,
  UpdateVaccinationInput,
} from '@/types/vaccination';

// Get all vaccination records for a pet
export async function getVaccinations(
  petId: string
): Promise<Vaccination[]> {
  const { data, error } = await supabase
    .from('vaccinations')
    .select('*')
    .eq('pet_id', petId)
    .order('vaccination_date', { ascending: false });

  if (error) throw error;

  return (data ?? []) as Vaccination[];
}

// Get one vaccination record
export async function getVaccinationById(
  vaccinationId: string
): Promise<Vaccination> {
  const { data, error } = await supabase
    .from('vaccinations')
    .select('*')
    .eq('id', vaccinationId)
    .single();

  if (error) throw error;

  return data as Vaccination;
}

// Add a vaccination record
export async function createVaccination(
  vaccination: CreateVaccinationInput
): Promise<Vaccination> {
  const { data, error } = await supabase
    .from('vaccinations')
    .insert(vaccination)
    .select()
    .single();

  if (error) throw error;

  return data as Vaccination;
}

// Update a vaccination record
export async function updateVaccination(
  vaccinationId: string,
  updates: UpdateVaccinationInput
): Promise<Vaccination> {
  const { data, error } = await supabase
    .from('vaccinations')
    .update(updates)
    .eq('id', vaccinationId)
    .select()
    .single();

  if (error) throw error;

  return data as Vaccination;
}

// Delete a vaccination record
export async function deleteVaccination(
  vaccinationId: string
): Promise<void> {
  const { error } = await supabase
    .from('vaccinations')
    .delete()
    .eq('id', vaccinationId);

  if (error) throw error;
}
