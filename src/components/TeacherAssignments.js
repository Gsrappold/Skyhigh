// src/components/TeacherAssignments.js - Fixed icons (use ArrowUpTrayIcon for upload)
import React, { useState, useEffect } from 'react';
import { collection, addDoc, getDocs, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from '../hooks/useAuth';
import { useDropzone } from 'react-dropzone';
import { PlusIcon, PencilIcon, TrashIcon, ArrowUpTrayIcon } from '@heroicons/react/24/outline'; // Fixed: ArrowUpTrayIcon

const TeacherAssignments = () => {
  const { user } = useAuth();
  const [classId, setClassId] = useState('defaultClass'); // MVP: Select class
  const [assignments, setAssignments] = useState([]);
  const [newAssignment, setNewAssignment] = useState({ title: '', description: '', dueDate: '', category: 'homework', points: 100 });
  const [editingId, setEditingId] = useState(null);
  const [editAssignment, setEditAssignment] = useState({});

  useEffect(() => {
    fetchAssignments();
  }, [classId, user?.uid]);

  const fetchAssignments = async () => {
    const snapshot = await getDocs(collection(db, 'classes', classId, 'assignments'));
    setAssignments(snapshot.docs.map(docSnap => ({ id: docSnap.id, ...docSnap.data() })));
  };

  const handleAddAssignment = async (e) => {
    e.preventDefault();
    await addDoc(collection(db, 'classes', classId, 'assignments'), newAssignment);
    setNewAssignment({ title: '', description: '', dueDate: '', category: 'homework', points: 100 });
    fetchAssignments();
  };

  const handleEditAssignment = (ass) => {
    setEditingId(ass.id);
    setEditAssignment(ass);
  };

  const handleUpdateAssignment = async (e) => {
    e.preventDefault();
    await updateDoc(doc(db, 'classes', classId, 'assignments', editingId), editAssignment);
    setEditingId(null);
    fetchAssignments();
  };

  const handleDeleteAssignment = async (id) => {
    if (window.confirm('Delete assignment?')) {
      await deleteDoc(doc(db, 'classes', classId, 'assignments', id));
      fetchAssignments();
    }
  };

  const { getRootProps, getInputProps } = useDropzone({
    accept: { 'application/pdf': [], 'image/*': [] },
    onDrop: (acceptedFiles) => {
      // Handle file upload (Cloudinary or Firebase Storage later)
      console.log('Files uploaded:', acceptedFiles);
    },
  });

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Assignments</h1>
      {/* Select Class */}
      <select value={classId} onChange={(e) => setClassId(e.target.value)} className="mb-6 p-2 border rounded">
        <option value="defaultClass">Math 101</option>
        {/* Dynamically load classes */}
      </select>

      {/* Add Assignment Form */}
      <form onSubmit={handleAddAssignment} className="bg-white p-6 rounded-lg shadow-md mb-6">
        <h2 className="text-xl font-bold mb-4">Add New Assignment</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <input type="text" placeholder="Title" value={newAssignment.title} onChange={(e) => setNewAssignment({ ...newAssignment, title: e.target.value })} className="p-3 border rounded-lg" required />
          <input type="date" value={newAssignment.dueDate} onChange={(e) => setNewAssignment({ ...newAssignment, dueDate: e.target.value })} className="p-3 border rounded-lg" required />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <input type="text" placeholder="Description" value={newAssignment.description} onChange={(e) => setNewAssignment({ ...newAssignment, description: e.target.value })} className="p-3 border rounded-lg" />
          <input type="number" placeholder="Points" value={newAssignment.points} onChange={(e) => setNewAssignment({ ...newAssignment, points: e.target.value })} className="p-3 border rounded-lg" />
        </div>
        <select value={newAssignment.category} onChange={(e) => setNewAssignment({ ...newAssignment, category: e.target.value })} className="p-3 border rounded-lg mb-4">
          <option value="homework">Homework</option>
          <option value="test">Test</option>
          <option value="project">Project</option>
        </select>
        <div {...getRootProps()} className="border-2 border-dashed rounded-lg p-4 mb-4">
          <input {...getInputProps()} />
          <ArrowUpTrayIcon className="h-6 w-6 inline mr-2" /> Upload Resources
        </div>
        <button type="submit" className="bg-green-500 text-white px-6 py-2 rounded hover:bg-green-600">Add Assignment</button>
      </form>

      {/* Assignments Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="p-4 text-left">Title</th>
              <th className="p-4 text-left">Due Date</th>
              <th className="p-4 text-left">Category</th>
              <th className="p-4 text-left">Points</th>
              <th className="p-4 text-left">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {assignments.map((ass) => (
              <tr key={ass.id}>
                <td className="p-4">{editingId === ass.id ? <input value={editAssignment.title || ''} onChange={(e) => setEditAssignment({ ...editAssignment, title: e.target.value })} className="p-1 border" /> : ass.title}</td>
                <td className="p-4">{editingId === ass.id ? <input type="date" value={editAssignment.dueDate || ''} onChange={(e) => setEditAssignment({ ...editAssignment, dueDate: e.target.value })} className="p-1 border" /> : new Date(ass.dueDate).toLocaleDateString()}</td>
                <td className="p-4">{ass.category}</td>
                <td className="p-4">{ass.points}</td>
                <td className="p-4">
                  {editingId === ass.id ? (
                    <button onClick={handleUpdateAssignment} className="bg-blue-500 text-white px-2 py-1 rounded mr-2">Save</button>
                  ) : (
                    <button onClick={() => handleEditAssignment(ass)} className="bg-yellow-500 text-white px-2 py-1 rounded mr-2"><PencilIcon className="h-4 w-4 inline" /> Edit</button>
                  )}
                  <button onClick={() => handleDeleteAssignment(ass.id)} className="bg-red-500 text-white px-2 py-1 rounded"><TrashIcon className="h-4 w-4 inline" /> Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TeacherAssignments;