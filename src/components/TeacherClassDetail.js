// src/components/TeacherClassDetail.js
import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { doc, getDoc, updateDoc, collection, getDocs, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from '../hooks/useAuth';

const TeacherClassDetail = () => {
  const { classId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [cls, setCls] = useState(null);
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [assignments, setAssignments] = useState([]);
  const [newAssign, setNewAssign] = useState({ title: '', dueDate: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // 1. Class
        const clsDoc = await getDoc(doc(db, 'classes', classId));
        if (!clsDoc.exists()) throw new Error('Class not found');
        const data = { id: clsDoc.id, ...clsDoc.data() };
        setCls(data);

        // 2. Students
        if (data.studentIds) {
          const studentPromises = data.studentIds.map(id => getDoc(doc(db, 'users', id)));
          const snaps = await Promise.all(studentPromises);
          const studs = snaps.map(s => ({ id: s.id, ...s.data() }));
          setStudents(studs);
        }

        // 3. Assignments
        const assignSnap = await getDocs(collection(db, 'assignments'));
        const assigns = assignSnap.docs
          .map(d => ({ id: d.id, ...d.data() }))
          .filter(a => a.classId === classId);
        setAssignments(assigns);

        // 4. Today's Attendance
        const today = new Date().toISOString().split('T')[0];
        const attDoc = await getDoc(doc(db, 'attendance', `${classId}_${today}`));
        if (attDoc.exists()) {
          setAttendance(attDoc.data());
        }
      } catch (err) {
        alert(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [classId]);

  const toggleAttendance = (studentId) => {
    setAttendance(prev => ({
      ...prev,
      [studentId]: !prev[studentId]
    }));
  };

  const saveAttendance = async () => {
    const today = new Date().toISOString().split('T')[0];
    await updateDoc(doc(db, 'attendance', `${classId}_${today}`), {
      ...attendance,
      classId,
      date: today,
      teacherId: user.uid,
      updatedAt: serverTimestamp()
    });
    alert('Attendance saved!');
  };

  const createAssignment = async (e) => {
    e.preventDefault();
    if (!newAssign.title) return alert('Title required');

    await addDoc(collection(db, 'assignments'), {
      title: newAssign.title,
      dueDate: newAssign.dueDate,
      classId,
      teacherId: user.uid,
      createdAt: serverTimestamp()
    });
    setNewAssign({ title: '', dueDate: '' });
    alert('Assignment created!');
    // Refresh assignments
    const snap = await getDocs(collection(db, 'assignments'));
    const assigns = snap.docs
      .map(d => ({ id: d.id, ...d.data() }))
      .filter(a => a.classId === classId);
    setAssignments(assigns);
  };

  if (loading) return <div className="p-8 text-center">Loading class...</div>;

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">{cls.name}</h1>
        <Link to="/teacher/classes" className="text-blue-600 hover:underline">Back to Classes</Link>
      </div>

      {/* Tabs */}
      <div className="flex space-x-8 border-b mb-6">
        <button className="pb-2 border-b-2 border-blue-600 font-medium">Students</button>
      </div>

      {/* Students & Attendance */}
      <div className="bg-white p-6 rounded-lg shadow mb-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold">Students ({students.length})</h2>
          <button
            onClick={saveAttendance}
            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
          >
            Save Attendance
          </button>
        </div>
        <div className="space-y-3">
          {students.map(stu => (
            <div key={stu.id} className="flex items-center justify-between p-3 border rounded">
              <div>
                <p className="font-medium">{stu.name || stu.email}</p>
              </div>
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={!!attendance[stu.id]}
                  onChange={() => toggleAttendance(stu.id)}
                  className="h-5 w-5"
                />
                <span>Present</span>
              </label>
            </div>
          ))}
        </div>
      </div>

      {/* Create Assignment */}
      <div className="bg-white p-6 rounded-lg shadow mb-6">
        <h2 className="text-lg font-semibold mb-4">Create Assignment</h2>
        <form onSubmit={createAssignment} className="space-y-4">
          <input
            type="text"
            placeholder="Assignment Title"
            value={newAssign.title}
            onChange={e => setNewAssign({ ...newAssign, title: e.target.value })}
            className="w-full px-3 py-2 border rounded"
          />
          <input
            type="date"
            value={newAssign.dueDate}
            onChange={e => setNewAssign({ ...newAssign, dueDate: e.target.value })}
            className="w-full px-3 py-2 border rounded"
          />
          <button
            type="submit"
            className="w-full py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Create Assignment
          </button>
        </form>
      </div>

      {/* Assignments List */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-lg font-semibold mb-4">Assignments</h2>
        {assignments.length === 0 ? (
          <p className="text-gray-500">No assignments yet.</p>
        ) : (
          <div className="space-y-3">
            {assignments.map(assign => (
              <div key={assign.id} className="flex justify-between items-center p-3 border rounded">
                <div>
                  <p className="font-medium">{assign.title}</p>
                  <p className="text-sm text-gray-600">
                    Due: {assign.dueDate || 'No due date'}
                  </p>
                </div>
                <Link
                  to={`/teacher/grade/${assign.id}`}
                  className="px-4 py-1 bg-indigo-600 text-white text-sm rounded hover:bg-indigo-700"
                >
                  Grade
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default TeacherClassDetail;