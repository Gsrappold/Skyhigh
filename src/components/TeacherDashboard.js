// src/components/TeacherDashboard.js - Overview page
import React, { useState, useEffect } from 'react';
import { collection, getDocs, doc, getDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from '../hooks/useAuth';
import { Link } from 'react-router-dom';
import { UserIcon, ChartBarIcon, CalendarIcon, BellIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';

const TeacherDashboard = () => {
  const { user, logout } = useAuth();
  const [profile, setProfile] = useState({ name: 'Teacher' });
  const [stats, setStats] = useState({ classes: 0, pendingGrades: 0, absences: 0, upcomingDue: 0 });
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const currentDate = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  useEffect(() => {
    if (user?.uid) {
      fetchData();
    }
  }, [user?.uid]);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Profile
      const profDoc = await getDoc(doc(db, 'teachers', user.uid));
      setProfile(profDoc.exists() ? { ...profDoc.data(), name: profDoc.data().name || 'Teacher' } : { name: 'Teacher' });

      // Stats (MVP: hardcoded or fetch from classes)
      const classesSnapshot = await getDocs(collection(db, 'classes'));
      const classes = [];
      let pendingGrades = 0, absences = 0, upcomingDue = 0;
      for (const classDoc of classesSnapshot.docs) {
        const classData = classDoc.data();
        if (classData.teacherId === user.uid) {
          classes.push(classData);
          // Mock stats - expand with subcollections
          pendingGrades += Math.floor(Math.random() * 5); // Simulate
          absences += Math.floor(Math.random() * 3);
          upcomingDue += Math.floor(Math.random() * 2);
        }
      }
      setStats({ classes: classes.length, pendingGrades, absences, upcomingDue });

      // Recent Activity (mock - fetch submissions/grades)
      setActivities([
        { type: 'Submission', student: 'John Doe', time: '2 hours ago' },
        { type: 'Grade Updated', student: 'Jane Smith', time: '1 day ago' },
        { type: 'Message', student: 'Bob Johnson', time: '3 days ago' }
      ]);
    } catch (err) {
      console.error('Error fetching teacher data:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="flex justify-center items-center h-screen">Loading...</div>;

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">Teacher Dashboard</h1>
          <p className="text-gray-600">{currentDate}</p>
        </div>
        <button onClick={logout} className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600">Logout</button>
      </div>

      {/* Quick Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="p-6 bg-white rounded-lg shadow-md">
          <UserIcon className="h-8 w-8 mb-2 text-blue-600" />
          <h3 className="text-lg font-semibold">Classes</h3>
          <p className="text-2xl">{stats.classes}</p>
        </div>
        <div className="p-6 bg-white rounded-lg shadow-md">
          <ExclamationTriangleIcon className="h-8 w-8 mb-2 text-orange-600" />
          <h3 className="text-lg font-semibold">Pending Grades</h3>
          <p className="text-2xl">{stats.pendingGrades}</p>
        </div>
        <div className="p-6 bg-white rounded-lg shadow-md">
          <ChartBarIcon className="h-8 w-8 mb-2 text-red-600" />
          <h3 className="text-lg font-semibold">Absences</h3>
          <p className="text-2xl">{stats.absences}</p>
        </div>
        <div className="p-6 bg-white rounded-lg shadow-md">
          <CalendarIcon className="h-8 w-8 mb-2 text-green-600" />
          <h3 className="text-lg font-semibold">Upcoming Due</h3>
          <p className="text-2xl">{stats.upcomingDue}</p>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <h2 className="text-2xl font-bold mb-4">Recent Activity</h2>
        <ul className="space-y-4">
          {activities.map((act, i) => (
            <li key={i} className="border-l-4 border-blue-500 pl-4">
              <p className="font-semibold">{act.type} from {act.student}</p>
              <p className="text-sm text-gray-600">{act.time}</p>
            </li>
          ))}
        </ul>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Link to="/teacher/classes" className="p-4 bg-white rounded-lg shadow-md text-center hover:shadow-lg transition-shadow">Classes</Link>
        <Link to="/teacher/assignments" className="p-4 bg-white rounded-lg shadow-md text-center hover:shadow-lg transition-shadow">Assignments</Link>
        <Link to="/teacher/gradebook" className="p-4 bg-white rounded-lg shadow-md text-center hover:shadow-lg transition-shadow">Gradebook</Link>
        <Link to="/teacher/attendance" className="p-4 bg-white rounded-lg shadow-md text-center hover:shadow-lg transition-shadow">Attendance</Link>
        <Link to="/teacher/messages" className="p-4 bg-white rounded-lg shadow-md text-center hover:shadow-lg transition-shadow">Messages</Link>
        <Link to="/teacher/reports" className="p-4 bg-white rounded-lg shadow-md text-center hover:shadow-lg transition-shadow">Reports</Link>
        <Link to="/teacher/settings" className="p-4 bg-white rounded-lg shadow-md text-center hover:shadow-lg transition-shadow">Settings</Link>
        <Link to="/teacher/profile" className="p-4 bg-white rounded-lg shadow-md text-center hover:shadow-lg transition-shadow">Profile</Link>
      </div>
    </div>
  );
};

export default TeacherDashboard;