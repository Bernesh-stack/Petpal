
GRANT USAGE ON SCHEMA public TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
  public.profiles,
  public.pets,
  public.vaccinations,
  public.medications,
  public.medication_logs,
  public.weight_entries,
  public.care_schedules,
  public.appointments,
  public.pet_emergency_info
TO authenticated;

-- 2. Enable Row Level Security on all 9 PetPal tables.
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vaccinations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medication_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weight_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.care_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pet_emergency_info ENABLE ROW LEVEL SECURITY;

-- 3. Automatically create a public.profiles row when a new auth user signs up.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email)
  VALUES (
    NEW.id,
    NULLIF(trim(COALESCE(NEW.raw_user_meta_data->>'full_name', '')), ''),
    COALESCE(NULLIF(trim(NEW.email), ''), NEW.id::text || '@petpal.local')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Backfill profiles for any already-registered auth users (e.g. Shakti).
INSERT INTO public.profiles (id, full_name, email)
SELECT
  u.id,
  NULLIF(trim(COALESCE(u.raw_user_meta_data->>'full_name', '')), ''),
  COALESCE(NULLIF(trim(u.email), ''), u.id::text || '@petpal.local')
FROM auth.users u
ON CONFLICT (id) DO NOTHING;

-- 4. profiles policies (user can only access their own profile)
DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
CREATE POLICY "profiles_select_own" ON public.profiles
  FOR SELECT TO authenticated
  USING (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;
CREATE POLICY "profiles_insert_own" ON public.profiles
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- 5. pets policies (user can only access their own pets)
DROP POLICY IF EXISTS "pets_select_own" ON public.pets;
CREATE POLICY "pets_select_own" ON public.pets
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "pets_insert_own" ON public.pets;
CREATE POLICY "pets_insert_own" ON public.pets
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "pets_update_own" ON public.pets;
CREATE POLICY "pets_update_own" ON public.pets
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "pets_delete_own" ON public.pets;
CREATE POLICY "pets_delete_own" ON public.pets
  FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- 6. vaccinations policies (scoped through owned pets)
DROP POLICY IF EXISTS "vaccinations_select_own" ON public.vaccinations;
CREATE POLICY "vaccinations_select_own" ON public.vaccinations
  FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.pets
    WHERE pets.id = vaccinations.pet_id AND pets.user_id = auth.uid()
  ));

DROP POLICY IF EXISTS "vaccinations_insert_own" ON public.vaccinations;
CREATE POLICY "vaccinations_insert_own" ON public.vaccinations
  FOR INSERT TO authenticated
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.pets
    WHERE pets.id = vaccinations.pet_id AND pets.user_id = auth.uid()
  ));

DROP POLICY IF EXISTS "vaccinations_update_own" ON public.vaccinations;
CREATE POLICY "vaccinations_update_own" ON public.vaccinations
  FOR UPDATE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.pets
    WHERE pets.id = vaccinations.pet_id AND pets.user_id = auth.uid()
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.pets
    WHERE pets.id = vaccinations.pet_id AND pets.user_id = auth.uid()
  ));

DROP POLICY IF EXISTS "vaccinations_delete_own" ON public.vaccinations;
CREATE POLICY "vaccinations_delete_own" ON public.vaccinations
  FOR DELETE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.pets
    WHERE pets.id = vaccinations.pet_id AND pets.user_id = auth.uid()
  ));

-- 7. medications policies (scoped through owned pets)
DROP POLICY IF EXISTS "medications_select_own" ON public.medications;
CREATE POLICY "medications_select_own" ON public.medications
  FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.pets
    WHERE pets.id = medications.pet_id AND pets.user_id = auth.uid()
  ));

DROP POLICY IF EXISTS "medications_insert_own" ON public.medications;
CREATE POLICY "medications_insert_own" ON public.medications
  FOR INSERT TO authenticated
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.pets
    WHERE pets.id = medications.pet_id AND pets.user_id = auth.uid()
  ));

DROP POLICY IF EXISTS "medications_update_own" ON public.medications;
CREATE POLICY "medications_update_own" ON public.medications
  FOR UPDATE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.pets
    WHERE pets.id = medications.pet_id AND pets.user_id = auth.uid()
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.pets
    WHERE pets.id = medications.pet_id AND pets.user_id = auth.uid()
  ));

DROP POLICY IF EXISTS "medications_delete_own" ON public.medications;
CREATE POLICY "medications_delete_own" ON public.medications
  FOR DELETE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.pets
    WHERE pets.id = medications.pet_id AND pets.user_id = auth.uid()
  ));

-- 8. medication_logs policies (scoped through medications -> owned pets)
DROP POLICY IF EXISTS "medication_logs_select_own" ON public.medication_logs;
CREATE POLICY "medication_logs_select_own" ON public.medication_logs
  FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.medications m
    JOIN public.pets p ON p.id = m.pet_id
    WHERE m.id = medication_logs.medication_id AND p.user_id = auth.uid()
  ));

DROP POLICY IF EXISTS "medication_logs_insert_own" ON public.medication_logs;
CREATE POLICY "medication_logs_insert_own" ON public.medication_logs
  FOR INSERT TO authenticated
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.medications m
    JOIN public.pets p ON p.id = m.pet_id
    WHERE m.id = medication_logs.medication_id AND p.user_id = auth.uid()
  ));

DROP POLICY IF EXISTS "medication_logs_update_own" ON public.medication_logs;
CREATE POLICY "medication_logs_update_own" ON public.medication_logs
  FOR UPDATE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.medications m
    JOIN public.pets p ON p.id = m.pet_id
    WHERE m.id = medication_logs.medication_id AND p.user_id = auth.uid()
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.medications m
    JOIN public.pets p ON p.id = m.pet_id
    WHERE m.id = medication_logs.medication_id AND p.user_id = auth.uid()
  ));

DROP POLICY IF EXISTS "medication_logs_delete_own" ON public.medication_logs;
CREATE POLICY "medication_logs_delete_own" ON public.medication_logs
  FOR DELETE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.medications m
    JOIN public.pets p ON p.id = m.pet_id
    WHERE m.id = medication_logs.medication_id AND p.user_id = auth.uid()
  ));

-- 9. weight_entries policies (scoped through owned pets)
DROP POLICY IF EXISTS "weight_entries_select_own" ON public.weight_entries;
CREATE POLICY "weight_entries_select_own" ON public.weight_entries
  FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.pets
    WHERE pets.id = weight_entries.pet_id AND pets.user_id = auth.uid()
  ));

DROP POLICY IF EXISTS "weight_entries_insert_own" ON public.weight_entries;
CREATE POLICY "weight_entries_insert_own" ON public.weight_entries
  FOR INSERT TO authenticated
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.pets
    WHERE pets.id = weight_entries.pet_id AND pets.user_id = auth.uid()
  ));

DROP POLICY IF EXISTS "weight_entries_update_own" ON public.weight_entries;
CREATE POLICY "weight_entries_update_own" ON public.weight_entries
  FOR UPDATE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.pets
    WHERE pets.id = weight_entries.pet_id AND pets.user_id = auth.uid()
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.pets
    WHERE pets.id = weight_entries.pet_id AND pets.user_id = auth.uid()
  ));

DROP POLICY IF EXISTS "weight_entries_delete_own" ON public.weight_entries;
CREATE POLICY "weight_entries_delete_own" ON public.weight_entries
  FOR DELETE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.pets
    WHERE pets.id = weight_entries.pet_id AND pets.user_id = auth.uid()
  ));

-- 10. care_schedules policies (scoped through owned pets)
DROP POLICY IF EXISTS "care_schedules_select_own" ON public.care_schedules;
CREATE POLICY "care_schedules_select_own" ON public.care_schedules
  FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.pets
    WHERE pets.id = care_schedules.pet_id AND pets.user_id = auth.uid()
  ));

DROP POLICY IF EXISTS "care_schedules_insert_own" ON public.care_schedules;
CREATE POLICY "care_schedules_insert_own" ON public.care_schedules
  FOR INSERT TO authenticated
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.pets
    WHERE pets.id = care_schedules.pet_id AND pets.user_id = auth.uid()
  ));

DROP POLICY IF EXISTS "care_schedules_update_own" ON public.care_schedules;
CREATE POLICY "care_schedules_update_own" ON public.care_schedules
  FOR UPDATE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.pets
    WHERE pets.id = care_schedules.pet_id AND pets.user_id = auth.uid()
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.pets
    WHERE pets.id = care_schedules.pet_id AND pets.user_id = auth.uid()
  ));

DROP POLICY IF EXISTS "care_schedules_delete_own" ON public.care_schedules;
CREATE POLICY "care_schedules_delete_own" ON public.care_schedules
  FOR DELETE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.pets
    WHERE pets.id = care_schedules.pet_id AND pets.user_id = auth.uid()
  ));

-- 11. appointments policies (scoped through owned pets)
DROP POLICY IF EXISTS "appointments_select_own" ON public.appointments;
CREATE POLICY "appointments_select_own" ON public.appointments
  FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.pets
    WHERE pets.id = appointments.pet_id AND pets.user_id = auth.uid()
  ));

DROP POLICY IF EXISTS "appointments_insert_own" ON public.appointments;
CREATE POLICY "appointments_insert_own" ON public.appointments
  FOR INSERT TO authenticated
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.pets
    WHERE pets.id = appointments.pet_id AND pets.user_id = auth.uid()
  ));

DROP POLICY IF EXISTS "appointments_update_own" ON public.appointments;
CREATE POLICY "appointments_update_own" ON public.appointments
  FOR UPDATE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.pets
    WHERE pets.id = appointments.pet_id AND pets.user_id = auth.uid()
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.pets
    WHERE pets.id = appointments.pet_id AND pets.user_id = auth.uid()
  ));

DROP POLICY IF EXISTS "appointments_delete_own" ON public.appointments;
CREATE POLICY "appointments_delete_own" ON public.appointments
  FOR DELETE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.pets
    WHERE pets.id = appointments.pet_id AND pets.user_id = auth.uid()
  ));

-- 12. pet_emergency_info policies (scoped through owned pets)
DROP POLICY IF EXISTS "pet_emergency_info_select_own" ON public.pet_emergency_info;
CREATE POLICY "pet_emergency_info_select_own" ON public.pet_emergency_info
  FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.pets
    WHERE pets.id = pet_emergency_info.pet_id AND pets.user_id = auth.uid()
  ));

DROP POLICY IF EXISTS "pet_emergency_info_insert_own" ON public.pet_emergency_info;
CREATE POLICY "pet_emergency_info_insert_own" ON public.pet_emergency_info
  FOR INSERT TO authenticated
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.pets
    WHERE pets.id = pet_emergency_info.pet_id AND pets.user_id = auth.uid()
  ));

DROP POLICY IF EXISTS "pet_emergency_info_update_own" ON public.pet_emergency_info;
CREATE POLICY "pet_emergency_info_update_own" ON public.pet_emergency_info
  FOR UPDATE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.pets
    WHERE pets.id = pet_emergency_info.pet_id AND pets.user_id = auth.uid()
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.pets
    WHERE pets.id = pet_emergency_info.pet_id AND pets.user_id = auth.uid()
  ));

DROP POLICY IF EXISTS "pet_emergency_info_delete_own" ON public.pet_emergency_info;
CREATE POLICY "pet_emergency_info_delete_own" ON public.pet_emergency_info
  FOR DELETE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.pets
    WHERE pets.id = pet_emergency_info.pet_id AND pets.user_id = auth.uid()
  ));
