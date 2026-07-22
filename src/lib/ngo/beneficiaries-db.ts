import { createScopedCollection, type BaseRecord } from './scoped-db';

export interface BeneficiaryRecord extends BaseRecord {
  name: string;
  age: number | null;
  gender: string | null;
  contact: string | null;
  status: string | null; // e.g. Active, Graduated, Discharged
  joinedDate: string | null;
  photo: string | null;
  notes: string | null;
}

const beneficiariesCollection = createScopedCollection<BeneficiaryRecord>(
  'ngo-beneficiaries.db',
  'beneficiaries'
);

export const getAllBeneficiariesForNgo = beneficiariesCollection.getAllForNgo;
export const getBeneficiary = beneficiariesCollection.getOne;
export const insertBeneficiary = beneficiariesCollection.insert;
export const removeBeneficiary = beneficiariesCollection.remove;
