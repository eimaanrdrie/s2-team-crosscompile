// Feature: Easy Ordering (OKU)
// Owner: 2411065

import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../../firebase"; // Dah confirm path ni betul berdasarkan gambar awak

// Fungsi untuk ambil setting user dari Firebase
export const getAccessibilitySettings = async (uid) => {
  const docRef = doc(db, "users", uid, "settings", "accessibility");
  const docSnap = await getDoc(docRef);
  
  if (docSnap.exists()) {
    return docSnap.data();
  } else {
    // Kalau user belum pernah set, pulangkan nilai default (false)
    return { largeText: false, highContrast: false };
  }
};

// Fungsi untuk simpan/update setting user ke Firebase
export const updateAccessibilitySettings = async (uid, settings) => {
  const docRef = doc(db, "users", uid, "settings", "accessibility");
  await setDoc(docRef, {
    ...settings,
    updatedAt: serverTimestamp()
  }, { merge: true });
};