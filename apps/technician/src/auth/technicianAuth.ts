import { createUserWithEmailAndPassword, getAuth, sendPasswordResetEmail, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, getFirestore, serverTimestamp, setDoc } from 'firebase/firestore';
import { app } from '../../../../packages/backend/firebaseApp';

const auth = getAuth(app);

export async function signInTechnician(email: string, password: string) {
  return signInWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
}

export async function signOutTechnician(): Promise<void> {
  await signOut(auth);
}

export async function registerTechnician(fullName: string, email: string, password: string) {
  const credential = await createUserWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
  await setDoc(doc(getFirestore(app), 'technicians', credential.user.uid), {
    name: fullName.trim(),
    email: email.trim().toLowerCase(),
    role: 'technician',
    availability: 'busy',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return credential.user;
}

export function sendTechnicianPasswordReset(email: string) {
  return sendPasswordResetEmail(auth, email.trim().toLowerCase());
}

export function technicianAuth() {
  return auth;
}
