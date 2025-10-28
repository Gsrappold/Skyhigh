// src/components/StudentProfile.jsx
import React from 'react';
import { useAuth } from '../hooks/useAuth';

const StudentProfile = () => {
  const { user } = useAuth();

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Student Profile</h1>
      <div className="bg-white p-6 rounded-lg shadow">
        <p><strong>Email:</strong> {user?.email}</p>
        <p><strong>Role:</strong> Student</p>
        <p className="mt-4 text-gray-600">
          View your progress, assignments, and grades.
        </p>
      </div>
    </div>
  );
};

export default StudentProfile;