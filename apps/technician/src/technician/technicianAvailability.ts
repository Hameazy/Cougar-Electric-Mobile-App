import {
  doc,
  getDoc,
  setDoc,
  type DocumentData,
} from 'firebase/firestore';
import { getFirestore } from 'firebase/firestore';
import { app } from '../../../../packages/backend/firebaseApp';

const TECHNICIANS_COLLECTION = 'technicians';

export type TechnicianAvailabilityStatus = 'available' | 'busy';

export function technicianDocPath(technicianId: string): string {
  return `${TECHNICIANS_COLLECTION}/${technicianId}`;
}

function readAvailability(data: DocumentData): TechnicianAvailabilityStatus | null {
  const value = data.availability;
  if (value === 'available' || value === 'busy') return value;
  return null;
}

export async function readTechnicianAvailability(
  technicianId: string,
): Promise<TechnicianAvailabilityStatus | null> {
  const db = getFirestore(app);
  const snapshot = await getDoc(doc(db, TECHNICIANS_COLLECTION, technicianId));
  if (!snapshot.exists()) return null;
  return readAvailability(snapshot.data());
}

export async function writeTechnicianAvailability(
  technicianId: string,
  availability: TechnicianAvailabilityStatus,
): Promise<void> {
  const db = getFirestore(app);
  await setDoc(
    doc(db, TECHNICIANS_COLLECTION, technicianId),
    {
      availability,
      updatedAt: new Date(),
    },
    { merge: true },
  );
}
