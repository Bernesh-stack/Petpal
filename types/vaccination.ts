export type VaccinationStatus =
  | 'completed'
  | 'upcoming'
  | 'due_today'
  | 'overdue';

export interface Vaccination {
  id: string;
  pet_id: string;
  vaccine_name: string;
  category: string | null;
  vaccination_date: string;
  next_due_date: string | null;
  clinic_name: string | null;
  veterinarian_name: string | null;
  batch_number: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateVaccinationInput {
  pet_id: string;
  vaccine_name: string;
  category?: string | null;
  vaccination_date: string;
  next_due_date?: string | null;
  clinic_name?: string | null;
  veterinarian_name?: string | null;
  batch_number?: string | null;
  notes?: string | null;
}

export type UpdateVaccinationInput = Partial<
  Omit<CreateVaccinationInput, 'pet_id'>
>;
