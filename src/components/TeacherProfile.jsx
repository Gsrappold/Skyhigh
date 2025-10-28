// src/components/TeacherProfile.jsx
import React from 'react';
import { useAuth } from '../hooks/useAuth';

const TeacherProfile = () => {
  const { user } = useAuth();

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Teacher Profile</h1>
      <div className="bg-white p-6 rounded-lg shadow">
        <p><strong>Email:</strong> {user?.email}</p>
        <p><strong>Role:</strong> Teacher</p>
        <p className="mt-4 text-gray-600">
          Edit your teaching preferences, classes, and availability here.
        </p>
      </div>
    </div>
  );
};

export default TeacherProfile;