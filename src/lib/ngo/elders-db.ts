import { createScopedCollection, type BaseRecord } from './scoped-db';

export interface ElderRecord extends BaseRecord {
  name: string;
  age: number | null;
  gender: string | null;
  guardianContact: string | null;
  roomNo: string | null;
  healthCondition: string | null;
  admissionDate: string | null;
  photo: string | null;
  notes: string | null;
}

const eldersCollection = createScopedCollection<ElderRecord>('ngo-elders.db', 'elders');

export const getAllEldersForNgo = eldersCollection.getAllForNgo;
export const getElder = eldersCollection.getOne;
export const insertElder = eldersCollection.insert;
export const removeElder = eldersCollection.remove;
