// src/components/Sidebar.js
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import {
  HomeIcon,
  UserGroupIcon,
  AcademicCapIcon,
  DocumentTextIcon,
  ChartBarIcon,
  CogIcon,
  UserCircleIcon,
  ArrowRightOnRectangleIcon,
} from '@heroicons/react/24/outline';

const Sidebar = () => {
  const { user, role, logout } = useAuth();
  const location = useLocation();

  const isActive = (path) => location.pathname.startsWith(path);

  const adminLinks = [
    { to: '/admin', label: 'Dashboard', icon: HomeIcon },
    { to: '/admin/users', label: 'Users', icon: UserGroupIcon },
    { to: '/admin/classes', label: 'Classes', icon: AcademicCapIcon },
    { to: '/admin/reports', label: 'Reports', icon: ChartBarIcon },
    { to: '/admin/settings', label: 'Settings', icon: CogIcon },
    { to: '/admin/profile', label: 'Profile', icon: UserCircleIcon },
  ];

  const teacherLinks = [
    { to: '/teacher', label: 'Dashboard', icon: HomeIcon },
    { to: '/teacher/classes', label: 'Classes', icon: AcademicCapIcon },
    { to: '/teacher/assignments', label: 'Assignments', icon: DocumentTextIcon },
    { to: '/teacher/gradebook', label: 'Gradebook', icon: ChartBarIcon },
    { to: '/teacher/attendance', label: 'Attendance', icon: UserGroupIcon },
    { to: '/teacher/messages', label: 'Messages', icon: DocumentTextIcon },
    { to: '/teacher/reports', label: 'Reports', icon: ChartBarIcon },
    { to: '/teacher/settings', label: 'Settings', icon: CogIcon },
    { to: '/teacher/profile', label: 'Profile', icon: UserCircleIcon },
  ];

  const links = role === 'admin' ? adminLinks : teacherLinks;

  return (
    <div className="fixed inset-y-0 left-0 w-64 bg-gradient-to-b from-gray-800 to-gray-900 text-white shadow-xl z-40">
      {/* Logo */}
      <div className="p-6 border-b border-gray-700">
        <h1 className="text-2xl font-bold tracking-tight">PackTracks</h1>
        <p className="text-xs text-gray-400 mt-1">{role?.toUpperCase()} PORTAL</p>
      </div>

      {/* User Info */}
      <div className="px-6 py-4 border-b border-gray-700">
        <p className="text-sm font-medium truncate">{user?.email}</p>
        <p className="text-xs text-gray-400">{role}</p>
      </div>

      {/* Navigation */}
      <nav className="mt-6 px-4 space-y-1">
        {links.map(({ to, label, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${
              isActive(to)
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-gray-300 hover:bg-gray-700 hover:text-white'
            }`}
          >
            <Icon className="h-5 w-5" />
            <span className="font-medium">{label}</span>
          </Link>
        ))}
      </nav>

      {/* Logout */}
      <div className="absolute bottom-0 w-full p-4 border-t border-gray-700">
        <button
          onClick={logout}
          className="flex items-center space-x-3 w-full px-4 py-3 rounded-lg text-red-400 hover:bg-gray-700 hover:text-red-300 transition-all"
        >
          <ArrowRightOnRectangleIcon className="h-5 w-5" />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;