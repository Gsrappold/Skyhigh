// src/components/TeacherGradebook.js - Grade entry table
import React, { useState, useEffect } from 'react';
import { collection, getDocs, doc, setDoc, getDoc } from 'firebase/firestore'; // Fixed: Added getDoc
import { db } from '../services/firebase';
import { useAuth } from '../hooks/useAuth';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'; // Added Legend

const TeacherGradebook = () => {
  const { user } = useAuth();
  const [classId, setClassId] = useState('defaultClass');
  const [students, setStudents] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [grades, setGrades] = useState({});
  const [trendsData, setTrendsData] = useState([]); // Fixed: Added state for trendsData
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.uid) {
      fetchGradebook();
    }
  }, [classId, user?.uid]);

  const fetchGradebook = async () => {
    setLoading(true);
    try {
      // Students (from class doc)
      const classDoc = await getDoc(doc(db, 'classes', classId));
      const classData = classDoc.data();
      setStudents(classData.students || []);

      // Assignments
      const assSnapshot = await getDocs(collection(db, 'classes', classId, 'assignments'));
      const assList = assSnapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      setAssignments(assList);

      // Grades
      const tempGrades = {};
      for (const ass of assSnapshot.docs) {
        const gradeSnapshot = await getDocs(collection(db, 'classes', classId, 'assignments', ass.id, 'grades'));
        tempGrades[ass.id] = {};
        gradeSnapshot.forEach(gradeDoc => {
          tempGrades[ass.id][gradeDoc.id] = gradeDoc.data();
        });
      }
      setGrades(tempGrades);

      // Calculate trendsData (class average per assignment)
      const trends = assList.map(ass => {
        const assGrades = tempGrades[ass.id] || {};
        const totalEarned = Object.values(assGrades).reduce((sum, g) => sum + (g.earned || 0), 0);
        const avg = classData.students?.length ? (totalEarned / classData.students.length / ass.points * 100) : 0;
        return { name: ass.title, grade: avg.toFixed(1) };
      });
      setTrendsData(trends);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleGradeChange = async (assId, studentId, value) => {
    const earned = parseFloat(value) || 0;
    setGrades(prev => ({ ...prev, [assId]: { ...prev[assId], [studentId]: { earned } } }));
    await setDoc(doc(db, 'classes', classId, 'assignments', assId, 'grades', studentId), { earned });
  };

  // Calculate student average
  const calculateStudentAvg = (studentId) => {
    if (assignments.length === 0) return 0;
    const total = assignments.reduce((sum, ass) => {
      const grade = grades[ass.id]?.[studentId]?.earned || 0;
      return sum + (grade / ass.points * 100);
    }, 0);
    return (total / assignments.length).toFixed(1);
  };

  if (loading) return <div className="flex justify-center items-center h-screen">Loading...</div>;

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Gradebook</h1>
      <div className="bg-white rounded-lg shadow-md overflow-x-auto mb-8">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="p-3 text-left">Student</th>
              {assignments.map(ass => <th key={ass.id} className="p-3 text-left">{ass.title} ({ass.points} pts)</th>)}
              <th className="p-3 text-left">Average</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {students.map(studentId => (
              <tr key={studentId}>
                <td className="p-3 font-medium">{studentId}</td>
                {assignments.map(ass => (
                  <td key={ass.id} className="p-3">
                    <input
                      type="number"
                      value={grades[ass.id]?.[studentId]?.earned || ''}
                      onChange={(e) => handleGradeChange(ass.id, studentId, e.target.value)}
                      className="w-16 p-1 border rounded"
                      min="0"
                      max={ass.points}
                    />
                    / {ass.points}
                  </td>
                ))}
                <td className="p-3 font-bold">{calculateStudentAvg(studentId)}%</td> {/* Fixed: Actual calc */}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Trends Chart */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold mb-4">Class Trends</h2>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={trendsData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Legend /> {/* Added */}
            <Line type="monotone" dataKey="grade" stroke="#8884d8" />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default TeacherGradebook;