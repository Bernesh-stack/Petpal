export type PetSpecies = 'dog' | 'cat' | 'bird' | 'fish' | 'other';

export interface Pet {
  id: string;
  ownerId: string;
  name: string;
  species: PetSpecies;
  breed?: string;
  birthDate?: string;
  weightKg?: number;
  photoUrl?: string;
}

export type CreatePetInput = Omit<Pet, 'id' | 'ownerId'>;
