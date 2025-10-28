// src/components/AdminRoutes.jsx
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import AdminDashboard from './AdminDashboard';
import AdminProfile from './AdminProfile';
import AdminUserManagement from './AdminUserManagement';

const AdminRoutes = () => (
  <Routes>
    <Route path="/" element={<AdminDashboard />} />
    <Route path="profile" element={<AdminProfile />} />
    <Route path="users" element={<AdminUserManagement />} />
    <Route path="*" element={<Navigate to="." replace />} />
  </Routes>
);

export default AdminRoutes;