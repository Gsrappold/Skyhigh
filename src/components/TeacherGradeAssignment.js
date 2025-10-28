// src/components/TeacherGradeAssignment.js
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, collection, getDocs, query, where, updateDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from '../hooks/useAuth';

const TeacherGradeAssignment = () => {
  const { assignmentId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [assignment, setAssignment] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState({});

  useEffect(() => {
    const fetchData = async () => {
      try {
        const assignDoc = await getDoc(doc(db, 'assignments', assignmentId));
        if (!assignDoc.exists()) throw new Error('Assignment not found');
        setAssignment({ id: assignDoc.id, ...assignDoc.data() });

        const q = query(
          collection(db, 'submissions'),
          where('assignmentId', '==', assignmentId)
        );
        const snap = await getDocs(q);
        const subs = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        setSubmissions(subs);
      } catch (err) {
        alert(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [assignmentId]);

  const handleGrade = async (submissionId, gradeInput) => {
    const grade = Number(gradeInput);
    if (isNaN(grade) || grade < 0 || grade > 100) {
      return alert('Grade must be 0–100');
    }

    setSaving(prev => ({ ...prev, [submissionId]: true }));
    try {
      await updateDoc(doc(db, 'submissions', submissionId), {
        grade,
        gradedBy: user.email,
        gradedAt: new Date(),
      });
      setSubmissions(prev =>
        prev.map(s => s.id === submissionId ? { ...s, grade } : s)
      );
    } catch (err) {
      alert('Failed to save grade');
    } finally {
      setSaving(prev => ({ ...prev, [submissionId]: false }));
    }
  };

  if (loading) return <div className="p-8 text-center">Loading...</div>;

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <button
        onClick={() => navigate('/teacher')}
        className="mb-4 text-blue-600 hover:underline"
      >
        Back to Dashboard
      </button>

      <h1 className="text-2xl font-bold mb-2">{assignment?.title}</h1>
      <p className="text-gray-600 mb-6">Due: {assignment?.dueDate || 'N/A'}</p>

      <div className="space-y-6">
        {submissions.length === 0 ? (
          <p className="text-gray-500">No submissions yet.</p>
        ) : (
          submissions.map(sub => (
            <div key={sub.id} className="bg-white p-5 rounded-lg shadow">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <p className="font-semibold">{sub.studentName || sub.studentEmail}</p>
                  <p className="text-sm text-gray-600">
                    Submitted: {sub.submittedAt ? new Date(sub.submittedAt.seconds * 1000).toLocaleString() : 'N/A'}
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <input
                    type="number"
                    min="0"
                    max="100"
                    placeholder="Grade"
                    defaultValue={sub.grade || ''}
                    className="w-20 px-2 py-1 border rounded text-center"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        handleGrade(sub.id, e.target.value);
                      }
                    }}
                  />
                  <button
                    onClick={(e) => {
                      const input = e.target.previousSibling;
                      handleGrade(sub.id, input.value);
                    }}
                    disabled={saving[sub.id]}
                    className="px-3 py-1 bg-green-600 text-white rounded text-sm disabled:opacity-50"
                  >
                    {saving[sub.id] ? 'Saving...' : 'Save'}
                  </button>
                </div>
              </div>

              {sub.fileUrl && (
                <a
                  href={sub.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 underline text-sm"
                >
                  View File
                </a>
              )}
              {sub.grade !== undefined && (
                <p className="mt-2 text-sm font-medium text-green-700">
                  Grade: {sub.grade}/100
                </p>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default TeacherGradeAssignment;