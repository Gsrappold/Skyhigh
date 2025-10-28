// src/components/ProfileRoutes.jsx
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import TeacherProfile from './TeacherProfile';
import StudentProfile from './StudentProfile';
import AdminProfile from './AdminProfile';

const ProfileRoutes = () => {
  const { role } = useAuth();

  // Optional: fallback if role not loaded yet
  if (!role) return <div className="p-8 text-center">Loading profile...</div>;

  return (
    <Routes>
      {/* Role-based profile */}
      {role === 'teacher' && <Route path="/" element={<TeacherProfile />} />}
      {role === 'student' && <Route path="/" element={<StudentProfile />} />}
      {role === 'admin' && <Route path="/" element={<AdminProfile />} />}

      {/* Redirect any unknown sub-path */}
      <Route path="*" element={<Navigate to="." replace />} />
    </Routes>
  );
};

export default ProfileRoutes;