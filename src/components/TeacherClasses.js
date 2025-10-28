// src/components/TeacherClasses.js (READ-ONLY)
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from '../hooks/useAuth';

const TeacherClasses = () => {
  const { user } = useAuth();
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchClasses = async () => {
      const q = query(collection(db, 'classes'), where('teacherId', '==', user.uid));
      const snap = await getDocs(q);
      setClasses(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      setLoading(false);
    };
    if (user) fetchClasses();
  }, [user]);

  if (loading) return <div className="p-8 text-center">Loading...</div>;

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">My Classes</h1>
      {classes.length === 0 ? (
        <p className="text-gray-500">No classes assigned. Contact admin.</p>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {classes.map(cls => (
            <Link
              key={cls.id}
              to={`/teacher/classes/${cls.id}`}
              className="block p-6 bg-white rounded-lg shadow hover:shadow-lg"
            >
              <h3 className="text-xl font-semibold">{cls.name}</h3>
              <p className="text-sm text-gray-600 mt-1">
                {cls.subject} • {cls.studentIds?.length || 0} students
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default TeacherClasses;