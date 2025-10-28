// src/components/TeacherAttendance.js - Fixed import (add getDoc)
import React, { useState, useEffect } from 'react';
import { collection, addDoc, getDocs, doc, getDoc, setDoc } from 'firebase/firestore'; // Added getDoc
import { db } from '../services/firebase';
import { useAuth } from '../hooks/useAuth';
import { CheckIcon, XMarkIcon, ClockIcon } from '@heroicons/react/24/outline';

const TeacherAttendance = () => {
  const { user } = useAuth();
  const [classId, setClassId] = useState('defaultClass');
  const [students, setStudents] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendance, setAttendance] = useState({});

  useEffect(() => {
    fetchAttendance();
  }, [classId, selectedDate]);

  const fetchAttendance = async () => {
    const classDoc = await getDoc(doc(db, 'classes', classId));
    setStudents(classDoc.data()?.students || []);

    const attSnapshot = await getDocs(collection(db, 'classes', classId, 'attendance', selectedDate, 'students'));
    const tempAtt = {};
    attSnapshot.forEach(doc => {
      tempAtt[doc.id] = doc.data().status;
    });
    setAttendance(tempAtt);
  };

  const handleStatusChange = async (studentId, status) => {
    setAttendance(prev => ({ ...prev, [studentId]: status }));
    await setDoc(doc(db, 'classes', classId, 'attendance', selectedDate, 'students', studentId), { status });
  };

  const getIcon = (status) => {
    if (status === 'present') return <CheckIcon className="h-5 w-5 text-green-600" />;
    if (status === 'tardy') return <ClockIcon className="h-5 w-5 text-yellow-600" />;
    return <XMarkIcon className="h-5 w-5 text-red-600" />;
  };

  const markAll = (status) => {
    students.forEach(studentId => handleStatusChange(studentId, status));
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Attendance</h1>
      <div className="mb-6">
        <select value={classId} onChange={(e) => setClassId(e.target.value)} className="p-2 border rounded mr-4">
          <option value="defaultClass">Math 101</option>
        </select>
        <input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} className="p-2 border rounded" />
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden mb-6">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="p-3 text-left">Student</th>
              <th className="p-3 text-left">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {students.map(studentId => (
              <tr key={studentId}>
                <td className="p-3">{studentId}</td>
                <td className="p-3">
                  <select value={attendance[studentId] || 'absent'} onChange={(e) => handleStatusChange(studentId, e.target.value)} className="p-1 border rounded">
                    <option value="present">Present</option>
                    <option value="absent">Absent</option>
                    <option value="tardy">Tardy</option>
                  </select>
                  {getIcon(attendance[studentId])}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex space-x-4">
        <button onClick={() => markAll('present')} className="bg-green-500 text-white px-4 py-2 rounded">All Present</button>
        <button onClick={() => markAll('absent')} className="bg-red-500 text-white px-4 py-2 rounded">All Absent</button>
      </div>
    </div>
  );
};

export default TeacherAttendance;