// src/App.js
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom'; // <-- THIS LINE WAS MISSING
import { useAuth } from './hooks/useAuth';
import Login from './components/Login';
import AdminRoutes from './components/AdminRoutes';
import TeacherRoutes from './components/TeacherRoutes';
import StudentRoutes from './components/StudentRoutes';
import ProtectedRoute from './components/ProtectedRoute';

const App = () => {
  const { loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route
        path="/admin/*"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminRoutes />
          </ProtectedRoute>
        }
      />
      <Route
        path="/teacher/*"
        element={
          <ProtectedRoute allowedRoles={['teacher', 'admin']}>
            <TeacherRoutes />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/*"
        element={
          <ProtectedRoute allowedRoles={['student']}>
            <StudentRoutes />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
};

export default App; // <-- THIS WAS MISSING