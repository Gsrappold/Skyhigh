// New src/components/StudentAssignments.js - Upcoming & status
import React, { useState, useEffect } from 'react';
import { collection, getDocs, doc, getDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from '../hooks/useAuth';
import { ExclamationTriangleIcon, CheckIcon, XMarkIcon } from '@heroicons/react/24/outline';

const StudentAssignments = () => {
  const { user } = useAuth();
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAssignments();
  }, [user?.uid]);

  const fetchAssignments = async () => {
    setLoading(true);
    try {
      const snapshot = await getDocs(collection(db, 'classes', 'defaultClass', 'assignments'));
      const assList = [];
      for (const docSnap of snapshot.docs) {
        const data = docSnap.data();
        const gradeDoc = await getDoc(doc(db, 'classes', 'defaultClass', 'assignments', docSnap.id, 'grades', user.uid));
        const earned = gradeDoc.exists() ? gradeDoc.data().earned : null;
        const status = new Date(data.dueDate) < new Date() ? (earned ? 'Graded' : 'Missing') : 'Upcoming';
        assList.push({ ...data, id: docSnap.id, earned, status });
      }
      setAssignments(assList.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate)));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    if (status === 'Graded') return <CheckIcon className="h-5 w-5 text-green-600" />;
    if (status === 'Missing') return <ExclamationTriangleIcon className="h-5 w-5 text-red-600" />;
    return <XMarkIcon className="h-5 w-5 text-gray-600" />;
  };

  if (loading) return <div className="flex justify-center items-center h-screen">Loading...</div>;

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Assignments</h1>
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="p-4 text-left">Assignment</th>
              <th className="p-4 text-left">Due Date</th>
              <th className="p-4 text-left">Status</th>
              <th className="p-4 text-left">Grade</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {assignments.map((ass) => (
              <tr key={ass.id} className="hover:bg-gray-50">
                <td className="p-4">{ass.name}</td>
                <td className="p-4">{new Date(ass.dueDate).toLocaleDateString()}</td>
                <td className="p-4 flex items-center">{getStatusIcon(ass.status)} {ass.status}</td>
                <td className="p-4">{ass.earned ? `${ass.earned}/${ass.points}` : 'N/A'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {assignments.length === 0 && <p className="text-center mt-8 text-gray-500">No assignments yet.</p>}
    </div>
  );
};

export default StudentAssignments;