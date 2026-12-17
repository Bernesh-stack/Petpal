export type PetSpecies = 'dog' | 'cat' | 'bird' | 'fish' | 'other';

export type PetGender = 'male' | 'female' | 'unknown';

export type WeightUnit = 'kg' | 'lb';

export interface Pet {
  id: string;
  user_id: string;
  name: string;
  animal_type: PetSpecies;
  breed: string;
  date_of_birth: string;
  gender: PetGender;
  current_weight: number;
  weight_unit: WeightUnit;
  color: string | null;
  microchip_number: string | null;
  adoption_date: string | null;
  photo_path: string | null;
  identification_details: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreatePetInput {
  name: string;
  animal_type: PetSpecies;
  breed: string;
  date_of_birth: string;
  gender?: PetGender;
  current_weight: number;
  weight_unit?: WeightUnit;
  color?: string | null;
  microchip_number?: string | null;
  adoption_date?: string | null;
  photo_path?: string | null;
  identification_details?: string | null;
}

export type UpdatePetInput = Partial<CreatePetInput>;
