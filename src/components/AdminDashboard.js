// src/components/AdminDashboard.js
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from '../hooks/useAuth';
import {
  UserGroupIcon,
  AcademicCapIcon,
  DocumentTextIcon,
  ChartBarIcon,
  BellIcon,
} from '@heroicons/react/24/outline';

const AdminDashboard = () => {
  const { user, logout } = useAuth();

  const [stats, setStats] = useState({
    totalUsers: 0,
    teachers: 0,
    students: 0,
    classes: 0,
    assignments: 0,
    pendingGrades: 0,
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  const currentDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // 1. Users
        const usersSnap = await getDocs(collection(db, 'users'));
        const users = usersSnap.docs.map(d => ({ id: d.id, ...d.data() }));
        const teachers = users.filter(u => u.role === 'teacher').length;
        const students = users.filter(u => u.role === 'student').length;

        // 2. Classes
        const classesSnap = await getDocs(collection(db, 'classes'));
        const classes = classesSnap.size;

        // 3. Assignments
        const assignSnap = await getDocs(collection(db, 'assignments'));
        const assignments = assignSnap.size;

        // 4. Pending Grades
        const subSnap = await getDocs(
          query(collection(db, 'submissions'), where('grade', '==', null))
        );
        const pendingGrades = subSnap.size;

        setStats({
          totalUsers: users.length,
          teachers,
          students,
          classes,
          assignments,
          pendingGrades,
        });

        // 5. Recent Activity (mock + real)
        const activity = [
          { type: 'User Created', desc: `Teacher: ${teachers > 0 ? users.find(u => u.role === 'teacher')?.email : 'N/A'}`, time: '2 hours ago' },
          { type: 'Class Created', desc: `New class added`, time: '5 hours ago' },
          { type: 'Assignment', desc: `${assignments} total`, time: 'Today' },
        ];
        setRecentActivity(activity);

      } catch (err) {
        console.error('Admin dashboard error:', err);
      } finally {
        setLoading(false);
      }
    };

    if (user) fetchData();
  }, [user]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl">Loading Admin Dashboard...</div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Admin Dashboard</h1>
            <p className="text-sm text-gray-600 mt-1">Welcome back, {user.email}</p>
          </div>
          <div className="flex items-center space-x-3">
            <Link
              to="/admin/profile"
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm font-medium"
            >
              Profile
            </Link>
            <button
              onClick={logout}
              className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 text-sm font-medium"
            >
              Logout
            </button>
          </div>
        </div>
        <p className="text-gray-500 mt-2">{currentDate}</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        <div className="bg-white p-5 rounded-lg shadow-sm text-center">
          <UserGroupIcon className="h-8 w-8 mx-auto mb-2 text-indigo-600" />
          <p className="text-sm text-gray-600">Total Users</p>
          <p className="text-2xl font-bold">{stats.totalUsers}</p>
        </div>
        <div className="bg-white p-5 rounded-lg shadow-sm text-center">
          <AcademicCapIcon className="h-8 w-8 mx-auto mb-2 text-green-600" />
          <p className="text-sm text-gray-600">Teachers</p>
          <p className="text-2xl font-bold">{stats.teachers}</p>
        </div>
        <div className="bg-white p-5 rounded-lg shadow-sm text-center">
          <UserGroupIcon className="h-8 w-8 mx-auto mb-2 text-blue-600" />
          <p className="text-sm text-gray-600">Students</p>
          <p className="text-2xl font-bold">{stats.students}</p>
        </div>
        <div className="bg-white p-5 rounded-lg shadow-sm text-center">
          <DocumentTextIcon className="h-8 w-8 mx-auto mb-2 text-purple-600" />
          <p className="text-sm text-gray-600">Classes</p>
          <p className="text-2xl font-bold">{stats.classes}</p>
        </div>
        <div className="bg-white p-5 rounded-lg shadow-sm text-center">
          <ChartBarIcon className="h-8 w-8 mx-auto mb-2 text-yellow-600" />
          <p className="text-sm text-gray-600">Assignments</p>
          <p className="text-2xl font-bold">{stats.assignments}</p>
        </div>
        <div className="bg-white p-5 rounded-lg shadow-sm text-center">
          <BellIcon className="h-8 w-8 mx-auto mb-2 text-red-600" />
          <p className="text-sm text-gray-600">Pending Grades</p>
          <p className="text-2xl font-bold">{stats.pendingGrades}</p>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
        <h2 className="text-xl font-bold mb-4">Recent Activity</h2>
        <ul className="space-y-3">
          {recentActivity.length === 0 ? (
            <li className="text-gray-500">No recent activity.</li>
          ) : (
            recentActivity.map((act, i) => (
              <li key={i} className="flex justify-between items-center py-2 border-b last:border-0">
                <div>
                  <p className="font-medium">{act.type}</p>
                  <p className="text-sm text-gray-600">{act.desc}</p>
                </div>
                <p className="text-xs text-gray-500">{act.time}</p>
              </li>
            ))
          )}
        </ul>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-xl font-bold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Link
            to="/admin/users"
            className="p-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg text-center hover:shadow-lg transition-shadow font-medium"
          >
            Manage Users
          </Link>
          <Link
            to="/admin/classes"
            className="p-4 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg text-center hover:shadow-lg transition-shadow font-medium"
          >
            Manage Classes
          </Link>
          <Link
            to="/admin/reports"
            className="p-4 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-lg text-center hover:shadow-lg transition-shadow font-medium"
          >
            View Reports
          </Link>
          <Link
            to="/admin/settings"
            className="p-4 bg-gradient-to-r from-gray-600 to-gray-700 text-white rounded-lg text-center hover:shadow-lg transition-shadow font-medium"
          >
            System Settings
          </Link>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-12 text-center text-sm text-gray-500">
        PackTracks © 2025 | Admin Portal
      </div>
    </div>
  );
};

export default AdminDashboard;