// New src/components/StudentClasses.js - Class list & details
import React, { useState, useEffect } from 'react';
import { collection, getDocs, doc, getDoc } from 'firebase/firestore';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { db } from '../services/firebase'; // Updated path
import { useAuth } from '../hooks/useAuth';
import { ChevronRightIcon } from '@heroicons/react/24/outline';
import { Link } from 'react-router-dom'; // Fixed: Added import for Link

const StudentClasses = () => {
  const { user } = useAuth();
  const [classes, setClasses] = useState([{ id: 'default', name: 'Math 101', average: 85, teacher: 'Mr. Smith' }]); // MVP: one class
  const [selectedClass, setSelectedClass] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchClasses();
  }, [user?.uid]);

  const fetchClasses = async () => {
    setLoading(true);
    try {
      // Fetch enrolled classes (MVP hardcoded, expand with query)
      const assSnapshot = await getDocs(collection(db, 'classes', 'defaultClass', 'assignments'));
      const gradesData = [];
      for (const assDoc of assSnapshot.docs) {
        const gradeDoc = await getDoc(doc(db, 'classes', 'defaultClass', 'assignments', assDoc.id, 'grades', user.uid));
        if (gradeDoc.exists()) gradesData.push({ date: assDoc.data().dueDate, grade: gradeDoc.data().earned / assDoc.data().points * 100 });
      }
      setClasses([{ id: 'default', name: 'Math 101', average: gradesData.reduce((a, b) => a + b.grade, 0) / gradesData.length || 0, teacher: 'Admin Teacher', trends: gradesData }]);
      setSelectedClass(classes[0]);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getColor = (grade) => grade >= 90 ? 'text-green-600' : grade >= 80 ? 'text-blue-600' : grade >= 70 ? 'text-yellow-600' : 'text-red-600';

  if (loading) return <div className="flex justify-center items-center h-screen">Loading...</div>;

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">My Classes</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {classes.map((cls) => (
          <div key={cls.id} onClick={() => setSelectedClass(cls)} className={`p-6 bg-white rounded-lg shadow-md cursor-pointer hover:shadow-lg transition-shadow ${getColor(cls.average)}`}>
            <h2 className="text-xl font-semibold mb-2">{cls.name}</h2>
            <p className="text-gray-600 mb-2">Teacher: {cls.teacher}</p>
            <p className={`text-2xl font-bold ${getColor(cls.average)}`}>{cls.average.toFixed(1)}%</p>
          </div>
        ))}
      </div>

      {selectedClass && (
        <div className="mt-8 bg-white rounded-lg shadow-md p-6">
          <h2 className="text-2xl font-bold mb-4">{selectedClass.name} Details</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={selectedClass.trends}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="grade" stroke="#8884d8" />
            </LineChart>
          </ResponsiveContainer>
          <div className="mt-4 flex justify-end">
            <ChevronRightIcon className="h-5 w-5 mr-1" /> <Link to="/student/assignments">View Assignments</Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentClasses;