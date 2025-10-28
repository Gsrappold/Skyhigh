// src/components/AdminProfile.jsx
import React from 'react';
import { useAuth } from '../hooks/useAuth';

const AdminProfile = () => {
  const { user } = useAuth();

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Admin Profile</h1>
      <div className="bg-white p-6 rounded-lg shadow">
        <p><strong>Email:</strong> {user?.email}</p>
        <p><strong>Role:</strong> Administrator</p>
        <p className="mt-4 text-gray-600">
          You have full system access. Use the sidebar to manage users and settings.
        </p>
      </div>
    </div>
  );
};

export default AdminProfile;