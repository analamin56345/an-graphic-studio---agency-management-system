
import { initializeApp } from 'firebase/app';
import { 
  getFirestore, 
  collection, 
  addDoc, 
  onSnapshot, 
  updateDoc, 
  deleteDoc, 
  doc, 
  query, 
  orderBy,
  getDocs
} from 'firebase/firestore';

/**
 * FIREBASE CONFIGURATION
 * Replace these values with your actual config from the Firebase Console.
 */
const firebaseConfig = {
  apiKey: "AIzaSyBFqzj312NW_HOttlmN_04INHkrqwghGdw",
  authDomain: "an-graphic-studio.firebaseapp.com",
  projectId: "an-graphic-studio",
  storageBucket: "an-graphic-studio.firebasestorage.app",
  messagingSenderId: "365203764796",
  appId: "1:365203764796:web:a5a59857fed7561fc73539"
};

const isFirebaseConfigured = firebaseConfig.apiKey !== "YOUR_API_KEY";
let db: any = null;

if (isFirebaseConfigured) {
  try {
    const app = initializeApp(firebaseConfig);
    db = getFirestore(app);
  } catch (error) {
    console.error("Firebase init error:", error);
  }
}

export { db, isFirebaseConfigured };

// Helper to handle local storage fallback for Demo Mode
const getLocalData = (key: string) => JSON.parse(localStorage.getItem(key) || '[]');
const setLocalData = (key: string, data: any) => localStorage.setItem(key, JSON.stringify(data));

// Unified CRUD Helpers (Firebase with Local Fallback)
export const addClient = async (client: any) => {
  if (db) {
    return await addDoc(collection(db, 'clients'), { ...client, createdAt: Date.now() });
  } else {
    const clients = getLocalData('demo_clients');
    const newClient = { ...client, id: Math.random().toString(36).substr(2, 9), createdAt: Date.now() };
    setLocalData('demo_clients', [newClient, ...clients]);
    window.dispatchEvent(new Event('storage_update'));
    return newClient;
  }
};

export const deleteClient = async (id: string) => {
  if (db) {
    return await deleteDoc(doc(db, 'clients', id));
  } else {
    const clients = getLocalData('demo_clients').filter((c: any) => c.id !== id);
    setLocalData('demo_clients', clients);
    window.dispatchEvent(new Event('storage_update'));
  }
};

export const addTask = async (task: any) => {
  if (db) {
    return await addDoc(collection(db, 'tasks'), { ...task, createdAt: Date.now() });
  } else {
    const tasks = getLocalData('demo_tasks');
    const newTask = { ...task, id: Math.random().toString(36).substr(2, 9), createdAt: Date.now() };
    setLocalData('demo_tasks', [newTask, ...tasks]);
    window.dispatchEvent(new Event('storage_update'));
    return newTask;
  }
};

export const toggleTask = async (id: string, completed: boolean) => {
  if (db) {
    return await updateDoc(doc(db, 'tasks', id), { completed });
  } else {
    const tasks = getLocalData('demo_tasks').map((t: any) => t.id === id ? { ...t, completed } : t);
    setLocalData('demo_tasks', tasks);
    window.dispatchEvent(new Event('storage_update'));
  }
};

export const deleteTask = async (id: string) => {
  if (db) {
    return await deleteDoc(doc(db, 'tasks', id));
  } else {
    const tasks = getLocalData('demo_tasks').filter((t: any) => t.id !== id);
    setLocalData('demo_tasks', tasks);
    window.dispatchEvent(new Event('storage_update'));
  }
};

export const getAllClients = async () => {
  if (db) {
    const q = query(collection(db, 'clients'), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } else {
    return getLocalData('demo_clients');
  }
};
