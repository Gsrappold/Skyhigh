// src/hooks/useAuth.js
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  onAuthStateChanged,
  signOut,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
} from 'firebase/firestore';
import { auth, db } from '../services/firebase';

const AuthContext = createContext(undefined);

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(() => {
    // 1. Restore role from localStorage on mount
    const saved = localStorage.getItem('userRole');
    return saved === 'admin' || saved === 'teacher' || saved === 'student' ? saved : null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);

      if (firebaseUser) {
        // 2. If role already in localStorage → use it (idle-proof)
        const cached = localStorage.getItem('userRole');
        if (cached === 'admin' || cached === 'teacher' || cached === 'student') {
          setRole(cached);
          setLoading(false);
          return;
        }

        // 3. Hard-code Gabe = admin
        if (firebaseUser.email === 'gabe.rappold@gmail.com') {
          setRole('admin');
          localStorage.setItem('userRole', 'admin');
          setLoading(false);
          return;
        }

        // 4. Fetch from Firestore (fallback)
        try {
          const snap = await getDoc(doc(db, 'users', firebaseUser.uid));
          const fetchedRole = snap.exists() ? snap.data().role || 'student' : 'student';
          setRole(fetchedRole);
          localStorage.setItem('userRole', fetchedRole);
        } catch {
          setRole('student');
          localStorage.setItem('userRole', 'student');
        }
      } else {
        setRole(null);
        localStorage.removeItem('userRole');
      }

      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const logout = async () => {
    localStorage.removeItem('userRole');
    await signOut(auth);
  };

  return (
    <AuthContext.Provider value={{ user, role, loading, logout }}>
      {children}
    </AuthContext.Provider>
  );
};