// src/components/StudentRoutes.js - Nested routes for student
import React from 'react';
import { Routes, Route } from 'react-router-dom';
import StudentDashboard from './StudentDashboard';
import StudentProfile from './StudentProfile';
import StudentClasses from './StudentClasses';
import StudentAssignments from './StudentAssignments';
import StudentNotifications from './StudentNotifications';
import StudentMessagesComponent from './StudentMessages';
import StudentSettings from './StudentSettings';

const StudentRoutes = () => (
  <Routes>
    <Route path="/" element={<StudentDashboard />} />
    <Route path="profile" element={<StudentProfile />} />
    <Route path="classes" element={<StudentClasses />} />
    <Route path="assignments" element={<StudentAssignments />} />
    <Route path="notifications" element={<StudentNotifications />} />
    <Route path="messages" element={<StudentMessagesComponent />} />
    <Route path="settings" element={<StudentSettings />} />
  </Routes>
);

export default StudentRoutes;