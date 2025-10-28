// src/components/AdminRoutes.js
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './Layout';
import AdminDashboard from './AdminDashboard';
import AdminProfile from './AdminProfile';
import AdminUserManagement from './AdminUserManagement';
import AdminClasses from './AdminClasses';
import AdminReports from './AdminReports'; // <-- THIS WAS MISSING

const AdminRoutes = () => (
  <Layout>
    <Routes>
      <Route path="/" element={<AdminDashboard />} />
      <Route path="profile" element={<AdminProfile />} />
      <Route path="users" element={<AdminUserManagement />} />
      <Route path="classes" element={<AdminClasses />} />
      <Route path="reports" element={<AdminReports />} /> {/* Now works */}
      <Route path="settings" element={<div className="p-8">Settings coming soon...</div>} />
      <Route path="*" element={<Navigate to="." replace />} />
    </Routes>
  </Layout>
);

export default AdminRoutes;