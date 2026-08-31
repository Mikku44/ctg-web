
import { getAuth } from "firebase/auth";
import { initializeApp } from "firebase/app";
import { enableMultiTabIndexedDbPersistence, getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const getEnv = (key: string) => {
  try {
    // @ts-ignore
    if (typeof import.meta !== "undefined" && (import.meta as any).env?.[key]) return (import.meta as any).env[key];
  } catch {}
  return (typeof process !== "undefined" ? (process.env as any)[key] : undefined) || (typeof process !== "undefined" ? (process.env as any)[`VITE_${key.slice(5)}`] : undefined);
};
const firebaseConfig = {
  apiKey: getEnv("VITE_apiKey") || process.env.VITE_apiKey,
  authDomain: getEnv("VITE_authDomain") || process.env.VITE_authDomain,
  projectId: getEnv("VITE_projectId") || process.env.VITE_projectId,
  storageBucket: getEnv("VITE_storageBucket") || process.env.VITE_storageBucket,
  messagingSenderId: getEnv("VITE_messagingSenderId") || process.env.VITE_messagingSenderId,
  appId: getEnv("VITE_appId") || process.env.VITE_appId
};


const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);


