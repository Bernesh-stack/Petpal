-- ============================================================================
-- PetPal Initial Database Schema
-- Target: Supabase PostgreSQL
--
-- Notes:
-- - RLS and security policies are intentionally omitted and will be configured
--   separately in the Supabase Dashboard.
-- - Uses UUID primary keys with gen_random_uuid() where appropriate.
-- - Uses timestamptz with now() for timestamps and date for calendar dates.
-- ============================================================================

-- Shared trigger function to automatically keep updated_at current on UPDATE.
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- 1. profiles
-- Stores user profile metadata linked 1:1 with Supabase auth.users.
-- ============================================================================
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text,
  email text NOT NULL CHECK (char_length(trim(email)) > 0),
  avatar_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- 2. pets
-- Stores pet profiles owned by a user (one profile -> many pets).
-- ============================================================================
CREATE TABLE public.pets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name text NOT NULL CHECK (char_length(trim(name)) > 0),
  -- Text (rather than a strict enum) keeps animal_type extensible beyond dog/cat.
  animal_type text NOT NULL CHECK (char_length(trim(animal_type)) > 0),
  breed text NOT NULL CHECK (char_length(trim(breed)) > 0),
  date_of_birth date NOT NULL,
  gender text NOT NULL DEFAULT 'unknown' CHECK (gender IN ('male', 'female', 'unknown')),
  current_weight numeric(6, 2) NOT NULL CHECK (current_weight > 0),
  weight_unit text NOT NULL DEFAULT 'kg' CHECK (weight_unit IN ('kg', 'lb')),
  color text,
  microchip_number text,
  adoption_date date,
  -- Stores the Supabase Storage object path rather than a hardcoded public URL.
  photo_path text,
  identification_details text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_pets_user_id ON public.pets(user_id);

CREATE TRIGGER trg_pets_updated_at
  BEFORE UPDATE ON public.pets
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- 3. vaccinations
-- Tracks vaccination records and optional next due dates for each pet.
-- ============================================================================
CREATE TABLE public.vaccinations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pet_id uuid NOT NULL REFERENCES public.pets(id) ON DELETE CASCADE,
  vaccine_name text NOT NULL CHECK (char_length(trim(vaccine_name)) > 0),
  category text,
  vaccination_date date NOT NULL,
  next_due_date date CHECK (next_due_date IS NULL OR next_due_date >= vaccination_date),
  clinic_name text,
  veterinarian_name text,
  batch_number text,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_vaccinations_pet_id ON public.vaccinations(pet_id);
CREATE INDEX idx_vaccinations_vaccination_date ON public.vaccinations(vaccination_date DESC);
CREATE INDEX idx_vaccinations_next_due_date ON public.vaccinations(next_due_date);

CREATE TRIGGER trg_vaccinations_updated_at
  BEFORE UPDATE ON public.vaccinations
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- 4. medications
-- Stores user-entered veterinary prescription schedules for each pet.
-- ============================================================================
CREATE TABLE public.medications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pet_id uuid NOT NULL REFERENCES public.pets(id) ON DELETE CASCADE,
  name text NOT NULL CHECK (char_length(trim(name)) > 0),
  instructions text NOT NULL CHECK (char_length(trim(instructions)) > 0),
  frequency text NOT NULL CHECK (char_length(trim(frequency)) > 0),
  start_date date NOT NULL,
  end_date date CHECK (end_date IS NULL OR end_date >= start_date),
  reminder_enabled boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_medications_pet_id ON public.medications(pet_id);
CREATE INDEX idx_medications_start_date ON public.medications(start_date);

CREATE TRIGGER trg_medications_updated_at
  BEFORE UPDATE ON public.medications
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- 5. medication_logs
-- Tracks individual scheduled doses and their completion status.
-- ============================================================================
CREATE TABLE public.medication_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  medication_id uuid NOT NULL REFERENCES public.medications(id) ON DELETE CASCADE,
  scheduled_at timestamptz NOT NULL,
  completed_at timestamptz,
  status text NOT NULL DEFAULT 'scheduled'
    CHECK (status IN ('scheduled', 'completed', 'missed', 'skipped')),
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_medication_logs_medication_id ON public.medication_logs(medication_id);
CREATE INDEX idx_medication_logs_scheduled_at ON public.medication_logs(scheduled_at);

-- ============================================================================
-- 6. weight_entries
-- Historical weight log entries for tracking a pet's weight over time.
-- ============================================================================
CREATE TABLE public.weight_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pet_id uuid NOT NULL REFERENCES public.pets(id) ON DELETE CASCADE,
  weight numeric(6, 2) NOT NULL CHECK (weight > 0),
  weight_unit text NOT NULL DEFAULT 'kg' CHECK (weight_unit IN ('kg', 'lb')),
  recorded_at timestamptz NOT NULL DEFAULT now(),
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_weight_entries_pet_id ON public.weight_entries(pet_id);
CREATE INDEX idx_weight_entries_pet_recorded_at ON public.weight_entries(pet_id, recorded_at DESC);

-- ============================================================================
-- 7. care_schedules
-- Shared schedule table for both feeding and grooming routines.
-- ============================================================================
CREATE TABLE public.care_schedules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pet_id uuid NOT NULL REFERENCES public.pets(id) ON DELETE CASCADE,
  care_type text NOT NULL CHECK (care_type IN ('feeding', 'grooming')),
  title text NOT NULL CHECK (char_length(trim(title)) > 0),
  description text,
  scheduled_at timestamptz NOT NULL,
  repeat_frequency text,
  reminder_enabled boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_care_schedules_pet_id ON public.care_schedules(pet_id);
CREATE INDEX idx_care_schedules_scheduled_at ON public.care_schedules(scheduled_at);

CREATE TRIGGER trg_care_schedules_updated_at
  BEFORE UPDATE ON public.care_schedules
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- 8. appointments
-- Tracks veterinary or care appointments for each pet.
-- ============================================================================
CREATE TABLE public.appointments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pet_id uuid NOT NULL REFERENCES public.pets(id) ON DELETE CASCADE,
  title text NOT NULL CHECK (char_length(trim(title)) > 0),
  clinic_name text,
  veterinarian_name text,
  appointment_at timestamptz NOT NULL,
  location text,
  notes text,
  status text NOT NULL DEFAULT 'scheduled'
    CHECK (status IN ('scheduled', 'completed', 'cancelled', 'missed')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_appointments_pet_id ON public.appointments(pet_id);
CREATE INDEX idx_appointments_appointment_at ON public.appointments(appointment_at);

CREATE TRIGGER trg_appointments_updated_at
  BEFORE UPDATE ON public.appointments
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- 9. pet_emergency_info
-- Stores at most one emergency contact & clinic record per pet (1:0..1).
-- ============================================================================
CREATE TABLE public.pet_emergency_info (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  -- UNIQUE enforces at most one emergency info record per pet.
  pet_id uuid NOT NULL UNIQUE REFERENCES public.pets(id) ON DELETE CASCADE,
  emergency_contact_name text NOT NULL CHECK (char_length(trim(emergency_contact_name)) > 0),
  emergency_contact_phone text NOT NULL CHECK (char_length(trim(emergency_contact_phone)) > 0),
  emergency_clinic_name text,
  emergency_clinic_phone text,
  important_notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_pet_emergency_info_updated_at
  BEFORE UPDATE ON public.pet_emergency_info
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();
