// src/components/AdminClasses.js
import React, { useState, useEffect } from 'react';
import { collection, getDocs, addDoc, updateDoc, doc, serverTimestamp } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from '../hooks/useAuth';

const AdminClasses = () => {
  const { user } = useAuth();
  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [students, setStudents] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [newClass, setNewClass] = useState({
    name: '',
    subject: '',
    teacherId: '',
    studentIds: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Teachers
        const teacherSnap = await getDocs(collection(db, 'users'));
        const teacherList = teacherSnap.docs
          .map(d => ({ id: d.id, ...d.data() }))
          .filter(u => u.role === 'teacher');
        setTeachers(teacherList);

        // Students
        const studentList = teacherSnap.docs
          .map(d => ({ id: d.id, ...d.data() }))
          .filter(u => u.role === 'student');
        setStudents(studentList);

        // Classes
        const classSnap = await getDocs(collection(db, 'classes'));
        const classList = classSnap.docs.map(d => ({ id: d.id, ...d.data() }));
        setClasses(classList);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const createClass = async (e) => {
    e.preventDefault();
    if (!newClass.name || !newClass.teacherId) return alert('Name and teacher required');

    try {
      await addDoc(collection(db, 'classes'), {
        name: newClass.name,
        subject: newClass.subject,
        teacherId: newClass.teacherId,
        studentIds: newClass.studentIds,
        createdBy: user.uid,
        createdAt: serverTimestamp()
      });
      alert('Class created!');
      setShowForm(false);
      setNewClass({ name: '', subject: '', teacherId: '', studentIds: [] });
      // Refresh
      const snap = await getDocs(collection(db, 'classes'));
      setClasses(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    } catch (err) {
      alert('Failed to create class');
    }
  };

  const toggleStudent = (studentId) => {
    setNewClass(prev => ({
      ...prev,
      studentIds: prev.studentIds.includes(studentId)
        ? prev.studentIds.filter(id => id !== studentId)
        : [...prev.studentIds, studentId]
    }));
  };

  if (loading) return <div className="p-8 text-center">Loading...</div>;

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Manage Classes</h1>
        <button
          onClick={() => setShowForm(true)}
          className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
        >
          + Create Class
        </button>
      </div>

      {/* Create Class Form */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Create New Class</h2>
            <form onSubmit={createClass} className="space-y-4">
              <input
                type="text"
                placeholder="Class Name (e.g. Algebra 1)"
                value={newClass.name}
                onChange={e => setNewClass({ ...newClass, name: e.target.value })}
                className="w-full px-3 py-2 border rounded"
                required
              />
              <input
                type="text"
                placeholder="Subject (e.g. Math)"
                value={newClass.subject}
                onChange={e => setNewClass({ ...newClass, subject: e.target.value })}
                className="w-full px-3 py-2 border rounded"
              />
              <select
                value={newClass.teacherId}
                onChange={e => setNewClass({ ...newClass, teacherId: e.target.value })}
                className="w-full px-3 py-2 border rounded"
                required
              >
                <option value="">Select Teacher</option>
                {teachers.map(t => (
                  <option key={t.id} value={t.id}>
                    {t.name || t.email}
                  </option>
                ))}
              </select>

              <div>
                <p className="font-medium mb-2">Add Students:</p>
                <div className="max-h-48 overflow-y-auto border rounded p-2 space-y-1">
                  {students.map(s => (
                    <label key={s.id} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={newClass.studentIds.includes(s.id)}
                        onChange={() => toggleStudent(s.id)}
                        className="h-4 w-4"
                      />
                      <span>{s.name || s.email}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex space-x-2">
                <button
                  type="submit"
                  className="flex-1 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  Create
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="flex-1 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Classes List */}
      <div className="space-y-6">
        {classes.length === 0 ? (
          <p className="text-gray-500">No classes yet. Create one!</p>
        ) : (
          classes.map(cls => (
            <div key={cls.id} className="bg-white p-6 rounded-lg shadow">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-xl font-semibold">{cls.name}</h3>
                  <p className="text-sm text-gray-600">{cls.subject}</p>
                  <p className="text-sm mt-1">
                    Teacher: {teachers.find(t => t.id === cls.teacherId)?.name || cls.teacherId}
                  </p>
                  <p className="text-sm">
                    Students: {cls.studentIds?.length || 0}
                  </p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AdminClasses;