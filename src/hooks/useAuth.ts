"use client";

import { useEffect, useState } from "react";
import { onAuthStateChanged, User } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { getUserRole } from "@/app/actions";

export type UserRole = "admin" | "employee" | null;

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<UserRole>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Guard: si l'objet auth n'est pas dispo (ex: SSR), on ignore l'abonnement
    if (!auth) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      
      if (currentUser) {
        try {
          // Force le rafraîchissement du token pour garantir que les claims/rôles sont à jour
          await currentUser.getIdToken(true);
          
          const res = await getUserRole(currentUser.uid, currentUser.email || "");
          if (res.success) {
            setRole(res.role as UserRole);
          } else {
            setRole("employee");
          }
        } catch (error) {
          console.error("Erreur de synchronisation du rôle", error);
          setRole("employee");
        }
      } else {
        setRole(null);
      }
      
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return { user, role, loading };
}
