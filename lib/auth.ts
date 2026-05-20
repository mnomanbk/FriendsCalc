import { collection, doc, getDoc, getDocs, query, setDoc, where } from 'firebase/firestore';
import { db } from './firebase';
import { UserProfile } from './store';

class MockUser {
  uid: string;
  constructor(uid: string) {
    this.uid = uid;
  }
}

export const loginWithUsername = async (username: string, pass: string) => {
  const q = query(collection(db, 'users'), where('username', '==', username.toLowerCase().trim()));
  const snap = await getDocs(q);
  if (snap.empty) throw new Error('Invalid username or password');
  // Since we are mocking, we are skipping actual password check and just getting the user.
  const profile = snap.docs[0].data() as UserProfile;
  const user = new MockUser(profile.uid);
  if (typeof window !== 'undefined') localStorage.setItem('mock_uid', profile.uid);
  return { user, profile };
};

export const registerWithUsername = async (fullName: string, username: string, pass: string, recoveryPhone: string) => {
  const usernameLower = username.toLowerCase().trim();
  const q = query(collection(db, 'users'), where('username', '==', usernameLower));
  const snap = await getDocs(q);
  if (!snap.empty) throw new Error('email-already-in-use');

  const uid = crypto.randomUUID();
  const profile: UserProfile = { uid, fullName, username: usernameLower, recoveryPhoneOrQuestion: recoveryPhone, createdAt: new Date().getTime() };
  await setDoc(doc(db, 'users', uid), profile);
  const user = new MockUser(uid);
  if (typeof window !== 'undefined') localStorage.setItem('mock_uid', uid);
  return { user, profile };
};

export const logout = () => {
    if (typeof window !== 'undefined') localStorage.removeItem('mock_uid');
    window.location.reload();
}
