import { createScopedCollection, type BaseRecord } from './scoped-db';

export interface AnimalRecord extends BaseRecord {
  name: string;
  species: string; // Dog, Cat, Cow, Bird, etc.
  breed: string | null;
  age: number | null;
  gender: string | null;
  healthStatus: string | null; // e.g. Healthy, Under treatment, Recovering
  vaccinated: boolean;
  rescueDate: string | null;
  adoptionStatus: string; // Available, Adopted, Not for adoption
  photo: string | null;
  notes: string | null;
}

const animalsCollection = createScopedCollection<AnimalRecord>('ngo-animals.db', 'animals');

export const getAllAnimalsForNgo = animalsCollection.getAllForNgo;
export const getAnimal = animalsCollection.getOne;
export const insertAnimal = animalsCollection.insert;
export const removeAnimal = animalsCollection.remove;
