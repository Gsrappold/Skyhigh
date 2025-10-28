// src/components/TeacherRoutes.js
import { Routes, Route, Navigate } from 'react-router-dom';
import TeacherDashboard from './TeacherDashboard';
import TeacherProfile from './TeacherProfile';
import TeacherGradeAssignment from './TeacherGradeAssignment';
import TeacherClasses from './TeacherClasses';
import TeacherClassDetail from './TeacherClassDetail';

const TeacherRoutes = () => (
  <Routes>
    <Route path="/" element={<TeacherDashboard />} />
    <Route path="profile" element={<TeacherProfile />} />
    <Route path="grade/:assignmentId" element={<TeacherGradeAssignment />} />
    <Route path="classes" element={<TeacherClasses />} />
    <Route path="classes/:classId" element={<TeacherClassDetail />} />
    <Route path="*" element={<Navigate to="." replace />} />
  </Routes>
);

export default TeacherRoutes;