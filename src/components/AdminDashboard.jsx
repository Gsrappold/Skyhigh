// src/components/AdminDashboard.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { UserIcon, ChartBarIcon } from '@heroicons/react/24/outline';

const AdminDashboard = () => {
  const { user, logout } = useAuth();

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
        <button
          onClick={logout}
          className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
        >
          Logout
        </button>
      </div>

      <p className="text-gray-500 mb-8">
        Welcome, {user?.email || 'Admin'}. Manage the system below.
      </p>

      {/* Quick Stats (Placeholder) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="p-6 bg-white rounded-lg shadow-md">
          <UserIcon className="h-8 w-8 mb-2 text-blue-500" />
          <h3 className="text-lg font-semibold">Total Users</h3>
          <p className="text-2xl">123</p> {/* Replace with real data */}
        </div>
        <div className="p-6 bg-white rounded-lg shadow-md">
          <ChartBarIcon className="h-8 w-8 mb-2 text-green-500" />
          <h3 className="text-lg font-semibold">Total Classes</h3>
          <p className="text-2xl">45</p> {/* Replace with real data */}
        </div>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Link
          to="/admin/users"
          className="p-4 bg-white rounded-lg shadow-md text-center hover:shadow-lg transition-shadow"
        >
          Manage Users
        </Link>
        <Link
          to="/admin/classes"
          className="p-4 bg-white rounded-lg shadow-md text-center hover:shadow-lg transition-shadow"
        >
          Manage Classes
        </Link>
        <Link
          to="/teacher"
          className="p-4 bg-white rounded-lg shadow-md text-center hover:shadow-lg transition-shadow"
        >
          Teacher Dashboard
        </Link>
      </div>
    </div>
  );
};

export default AdminDashboard;