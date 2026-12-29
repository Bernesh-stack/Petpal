import type { CreatePetInput, PetGender, PetSpecies, WeightUnit } from '@/types/pet';
import type { CreateVaccinationInput } from '@/types/vaccination';
import type { CreateMedicationInput } from '@/types/medication';
const VALID_PET_SPECIES: readonly PetSpecies[] = [
  'dog',
  'cat',
  'bird',
  'fish',
  'other',
];

const VALID_PET_GENDERS: readonly PetGender[] = ['male', 'female', 'unknown'];

const VALID_WEIGHT_UNITS: readonly WeightUnit[] = ['kg', 'lb'];

export type PetFormErrors = Partial<Record<keyof CreatePetInput, string>>;

export interface PetValidationResult {
  isValid: boolean;
  errors: PetFormErrors;
}


export function isNonEmpty(value: string): boolean {
  return value.trim().length > 0;
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}


export function isValidPetSpecies(value: string): value is PetSpecies {
  return (VALID_PET_SPECIES as readonly string[]).includes(value);
}


export function isValidPetGender(value: string): value is PetGender {
  return (VALID_PET_GENDERS as readonly string[]).includes(value);
}


export function isValidWeightUnit(value: string): value is WeightUnit {
  return (VALID_WEIGHT_UNITS as readonly string[]).includes(value);
}


export function isValidPetWeight(weight: number): boolean {
  return typeof weight === 'number' && Number.isFinite(weight) && weight > 0;
}


export function isValidPastOrTodayDate(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;

  const endOfToday = new Date();
  endOfToday.setHours(23, 59, 59, 999);

  const ymdMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (ymdMatch) {
    const year = Number(ymdMatch[1]);
    const month = Number(ymdMatch[2]);
    const day = Number(ymdMatch[3]);
    const parsed = new Date(year, month - 1, day);

    const isExactCalendarDate =
      parsed.getFullYear() === year &&
      parsed.getMonth() === month - 1 &&
      parsed.getDate() === day;

    return isExactCalendarDate && parsed.getTime() <= endOfToday.getTime();
  }

  const parsed = new Date(trimmed);
  return !Number.isNaN(parsed.getTime()) && parsed.getTime() <= endOfToday.getTime();
}


export function validatePetForm(
  input: Partial<CreatePetInput>
): PetValidationResult {
  const errors: PetFormErrors = {};

  if (!input.name || !isNonEmpty(input.name)) {
    errors.name = 'Pet name is required.';
  }

  if (!input.animal_type || !isValidPetSpecies(input.animal_type)) {
    errors.animal_type = 'Please select a supported animal type.';
  }

  if (!input.breed || !isNonEmpty(input.breed)) {
    errors.breed = 'Breed is required.';
  }

  if (!input.date_of_birth || !isNonEmpty(input.date_of_birth)) {
    errors.date_of_birth = 'Date of birth is required.';
  } else if (!isValidPastOrTodayDate(input.date_of_birth)) {
    errors.date_of_birth = 'Date of birth must be a valid date not in the future.';
  }

  if (!input.gender || !isValidPetGender(input.gender)) {
    errors.gender = 'Gender must be male, female, or unknown.';
  }

  if (
    input.current_weight === undefined ||
    input.current_weight === null ||
    !isValidPetWeight(input.current_weight)
  ) {
    errors.current_weight = 'Weight must be a finite number greater than zero.';
  }

  if (input.weight_unit !== undefined && !isValidWeightUnit(input.weight_unit)) {
    errors.weight_unit = 'Weight unit must be kg or lb.';
  }

  if (
    input.adoption_date !== undefined &&
    input.adoption_date !== null &&
    isNonEmpty(input.adoption_date) &&
    !isValidPastOrTodayDate(input.adoption_date)
  ) {
    errors.adoption_date = 'Adoption date must be a valid date not in the future.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}


export interface VaccinationFormErrors {
  vaccine_name?: string;
  vaccination_date?: string;
  next_due_date?: string;
}

export interface VaccinationValidationResult {
  isValid: boolean;
  errors: VaccinationFormErrors;
}

function parseStrictYMDDate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const parsed = new Date(year, month - 1, day);

  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  ) {
    return null;
  }

  return parsed;
}

export function validateVaccination(
  vaccination: CreateVaccinationInput
): VaccinationValidationResult {
  const errors: VaccinationFormErrors = {};

  const vaccineName = vaccination.vaccine_name.trim();

  if (!vaccineName) {
    errors.vaccine_name = 'Vaccine name is required.';
  }

  const endOfToday = new Date();
  endOfToday.setHours(23, 59, 59, 999);

  const vaccinationDate = parseStrictYMDDate(vaccination.vaccination_date);

  if (!vaccinationDate) {
    errors.vaccination_date = 'Enter a valid vaccination date.';
  } else if (vaccinationDate.getTime() > endOfToday.getTime()) {
    errors.vaccination_date = 'Vaccination date cannot be in the future.';
  }

  const rawNextDueDate = vaccination.next_due_date?.trim();
  if (rawNextDueDate) {
    const nextDueDate = parseStrictYMDDate(rawNextDueDate);

    if (!nextDueDate) {
      errors.next_due_date = 'Enter a valid next due date.';
    } else if (
      vaccinationDate &&
      nextDueDate.getTime() < vaccinationDate.getTime()
    ) {
      errors.next_due_date =
        'Next due date cannot be before vaccination date.';
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export interface MedicationFormErrors {
  name?: string;
  instructions?: string;
  frequency?: string;
  start_date?: string;
  end_date?: string;
}

export interface MedicationValidationResult {
  isValid: boolean;
  errors: MedicationFormErrors;
}

function isValidDate(date: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return false;
  }

  const [year, month, day] = date.split('-').map(Number);
  const parsedDate = new Date(Date.UTC(year, month - 1, day));

  return (
    parsedDate.getUTCFullYear() === year &&
    parsedDate.getUTCMonth() === month - 1 &&
    parsedDate.getUTCDate() === day
  );
}

export function validateMedication(
  medication: CreateMedicationInput
): MedicationValidationResult {
  const errors: MedicationFormErrors = {};

  // Medication name
  if (!medication.name.trim()) {
    errors.name = 'Medication name is required.';
  }

  // Instructions
  if (!medication.instructions.trim()) {
    errors.instructions = 'Medication instructions are required.';
  }

  // Frequency
  if (!medication.frequency.trim()) {
    errors.frequency = 'Medication frequency is required.';
  }

  // Start date
  if (!isValidDate(medication.start_date)) {
    errors.start_date = 'Enter a valid start date.';
  }

  // End date
  if (medication.end_date) {
    if (!isValidDate(medication.end_date)) {
      errors.end_date = 'Enter a valid end date.';
    } else if (
      isValidDate(medication.start_date) &&
      medication.end_date < medication.start_date
    ) {
      errors.end_date =
        'End date cannot be earlier than start date.';
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}



