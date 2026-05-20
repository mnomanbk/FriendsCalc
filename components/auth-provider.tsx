"use client";
import { useEffect } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuthStore, UserProfile } from "@/lib/store";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { setUser, setProfile, setLoading } = useAuthStore();
  
  useEffect(() => {
    let unsubProfile = () => {};

    const uid = localStorage.getItem('mock_uid');
    
    if (!uid) {
      setUser(null);
      setProfile(null);
      setLoading(false);
    } else {
      setUser({ uid });
      unsubProfile = onSnapshot(doc(db, "users", uid), (docSnap) => {
        if (docSnap.exists()) {
          setProfile(docSnap.data() as UserProfile);
        } else {
            // Document deleted, log out
            localStorage.removeItem('mock_uid');
            setUser(null);
            setProfile(null);
        }
        setLoading(false);
      });
    }

    return () => unsubProfile();
  }, [setUser, setProfile, setLoading]);

  return <>{children}</>;
}
