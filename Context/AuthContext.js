// Context/AuthContext.js
import { createContext, useContext, useEffect, useState } from "react";
import { auth, db } from "../firebase/firebase";
import * as Google from "expo-auth-session/providers/google";
import * as WebBrowser from "expo-web-browser";
import { GoogleAuthProvider, signInWithCredential } from "firebase/auth";
import * as AuthSession from "expo-auth-session";

WebBrowser.maybeCompleteAuthSession();

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
} from "firebase/auth";
import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); // Firebase Auth
  const [userProfile, setUserProfile] = useState(null); // Firestore data
  const [loading, setLoading] = useState(true);

  // pour la connexion via google
  const [request, response, promptAsync] = Google.useIdTokenAuthRequest({
    client_id:
      "799981742408-hs5jpanm4rarn2p644ht125m464ol5sh.apps.googleusercontent.com",
    androidClientId:
      "799981742408-vbbdf4n7erk0gk91400ni7v35jlfgkvl.apps.googleusercontent.com",
    iosClientId:
      "799981742408-56m1ueep8n00mlsnakcjj3e9ejk1nqtg.apps.googleusercontent.com",
    redirectUri: AuthSession.makeRedirectUri({ scheme: "link" }),
    // ton Web Client ID Firebase
  });

  // connexion via google
  useEffect(() => {
    if (response?.type === "success") {
      const { id_token } = response.params;
      const credential = GoogleAuthProvider.credential(id_token);
      signInWithCredential(auth, credential);
    }
  }, [response]);

  const loginWithGoogle = async () => {
    if (!request) return;
    await promptAsync();
  };
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        try {
          const userRef = doc(db, "users", currentUser.uid);
          const snap = await getDoc(userRef);

          if (snap.exists()) {
            setUserProfile(snap.data());
          } else {
            const newProfile = {
              prenom: currentUser.displayName || "Utilisateur",
              matricule: "N/A",
              departement: "N/A",
              number: "N/A",
              email: currentUser.email,
              role: "student",
              createdAt: serverTimestamp(),
            };
            await setDoc(userRef, newProfile);
            setUserProfile(newProfile);
          }
        } catch (e) {
          console.error("Erreur Firestore:", e);
          setUserProfile(null);
        }
      } else {
        setUser(null);
        setUserProfile(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  // Nouvelle fonction pour mettre à jour le profil utilisateur (photo, nom, etc.)
  const updateUserProfile = async (updates) => {
    if (!user) return;
    try {
      const userRef = doc(db, "users", user.uid);
      await updateDoc(userRef, updates);

      if (updates.photoURL) {
        await updateProfile(user, { photoURL: updates.photoURL });
      }

      // Mettre à jour le contexte pour re-render partout
      setUserProfile({ ...userProfile, ...updates });
    } catch (err) {
      console.error("Erreur updateUserProfile:", err);
    }
  };

  const register = async (data) => {
    const { email, password, prenom, matricule, departement, number, name } =
      data;
    const cred = await createUserWithEmailAndPassword(auth, email, password);

    await setDoc(doc(db, "users", cred.user.uid), {
      name,
      prenom,
      matricule,
      departement,
      number,
      email,
      role: "student",
      createdAt: serverTimestamp(),
    });
  };

  const login = (email, password) =>
    signInWithEmailAndPassword(auth, email, password);
  const logout = () => signOut(auth);

  // mot de passe oublier
  const resetPassword = async (email) => {
  try {
    await sendPasswordResetEmail(auth, email);
    alert("Un email de réinitialisation a été envoyé !");
  } catch (err) {
    console.error("Erreur resetPassword:", err);
    alert("Impossible d'envoyer l'email. Vérifie l'adresse saisie.");
  }
};
  return (
    <AuthContext.Provider
      value={{
        user,
        userProfile,
        setUserProfile,
        updateUserProfile,
        loginWithGoogle,
        register,
        login,
        logout,
        resetPassword
      }}
    >
      {!loading && children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
