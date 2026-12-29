export type MedicationLogStatus =
  | 'scheduled'
  | 'completed'
  | 'missed'
  | 'skipped';

export interface Medication {
  id: string;
  pet_id: string;
  name: string;
  instructions: string;
  frequency: string;
  start_date: string;
  end_date: string | null;
  reminder_enabled: boolean;
  created_at: string;
  updated_at: string;
}

// Input used when creating a medication
export interface CreateMedicationInput {
  pet_id: string;
  name: string;
  instructions: string;
  frequency: string;
  start_date: string;
  end_date?: string | null;
  reminder_enabled?: boolean;
}

// Input used when updating a medication
export type UpdateMedicationInput =
  Partial<Omit<CreateMedicationInput, 'pet_id'>>;

// Medication dose log database record
export interface MedicationLog {
  id: string;
  medication_id: string;
  scheduled_at: string;
  completed_at: string | null;
  status: MedicationLogStatus;
  notes: string | null;
  created_at: string;
}

// Input used when creating a dose log
export interface CreateMedicationLogInput {
  medication_id: string;
  scheduled_at: string;
  completed_at?: string | null;
  status?: MedicationLogStatus;
  notes?: string | null;
}

// Input used when updating a dose log
export type UpdateMedicationLogInput =
  Partial<Omit<CreateMedicationLogInput, 'medication_id'>>;
