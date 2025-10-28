// src/components/StudentRoutes.jsx
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import StudentDashboard from './StudentDashboard';
import StudentProfile from './StudentProfile';

const StudentRoutes = () => (
  <Routes>
    <Route path="/" element={<StudentDashboard />} />
    <Route path="profile" element={<StudentProfile />} />
    <Route path="*" element={<Navigate to="." replace />} />
  </Routes>
);

export default StudentRoutes;