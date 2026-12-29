
import { supabase } from '@/utils/supabase';

import type {
  Medication,
  CreateMedicationInput,
  UpdateMedicationInput,
  MedicationLog,
  CreateMedicationLogInput,
  UpdateMedicationLogInput,
} from '@/types/medication';



export async function getMedications(
  petId: string
): Promise<Medication[]> {
  const { data, error } = await supabase
    .from('medications')
    .select('*')
    .eq('pet_id', petId)
    .order('start_date', { ascending: false });

  if (error) throw error;

  return (data ?? []) as Medication[];
}


export async function getMedicationById(
  medicationId: string
): Promise<Medication> {
  const { data, error } = await supabase
    .from('medications')
    .select('*')
    .eq('id', medicationId)
    .single();

  if (error) throw error;

  return data as Medication;
}


export async function createMedication(
  medication: CreateMedicationInput
): Promise<Medication> {
  const { data, error } = await supabase
    .from('medications')
    .insert(medication)
    .select()
    .single();

  if (error) throw error;

  return data as Medication;
}

// Update an existing medication
export async function updateMedication(
  medicationId: string,
  updates: UpdateMedicationInput
): Promise<Medication> {
  const { data, error } = await supabase
    .from('medications')
    .update(updates)
    .eq('id', medicationId)
    .select()
    .single();

  if (error) throw error;

  return data as Medication;
}

// Delete a medication
export async function deleteMedication(
  medicationId: string
): Promise<void> {
  const { error } = await supabase
    .from('medications')
    .delete()
    .eq('id', medicationId);

  if (error) throw error;
}

// ============================================
// MEDICATION LOG OPERATIONS
// ============================================

// Get all dose logs for a medication
export async function getMedicationLogs(
  medicationId: string
): Promise<MedicationLog[]> {
  const { data, error } = await supabase
    .from('medication_logs')
    .select('*')
    .eq('medication_id', medicationId)
    .order('scheduled_at', { ascending: false });

  if (error) throw error;

  return (data ?? []) as MedicationLog[];
}

// Create a medication dose log
export async function createMedicationLog(
  log: CreateMedicationLogInput
): Promise<MedicationLog> {
  const { data, error } = await supabase
    .from('medication_logs')
    .insert(log)
    .select()
    .single();

  if (error) throw error;

  return data as MedicationLog;
}

// Update a medication dose log
export async function updateMedicationLog(
  logId: string,
  updates: UpdateMedicationLogInput
): Promise<MedicationLog> {
  const { data, error } = await supabase
    .from('medication_logs')
    .update(updates)
    .eq('id', logId)
    .select()
    .single();

  if (error) throw error;

  return data as MedicationLog;
}

// Delete a medication dose log
export async function deleteMedicationLog(
  logId: string
): Promise<void> {
  const { error } = await supabase
    .from('medication_logs')
    .delete()
    .eq('id', logId);

  if (error) throw error;
}
