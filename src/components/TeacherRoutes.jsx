// src/components/TeacherRoutes.jsx
import React from 'react';
import { Routes, Route } from 'react-router-dom';
import TeacherDashboard from './TeacherDashboard';
import TeacherProfile from './TeacherProfile';
import TeacherGradeAssignment from './TeacherGradeAssignment';

const TeacherRoutes = () => (
  <Routes>
    <Route path="/" element={<TeacherDashboard />} />
    <Route path="profile" element={<TeacherProfile />} />
    <Route path="grade/:assignmentId" element={<TeacherGradeAssignment />} />
    <Route path="*" element={<Navigate to="." replace />} />
  </Routes>
);

export default TeacherRoutes;