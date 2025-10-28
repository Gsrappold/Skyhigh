// src/components/StudentDashboard.js - Fixed logout (use hook directly)
import React, { useState, useEffect } from 'react';
import { collection, getDocs, doc, getDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from '../hooks/useAuth'; // Import useAuth for logout
import { Link } from 'react-router-dom';
import { UserIcon, ChartBarIcon, CalendarIcon, BellIcon } from '@heroicons/react/24/outline';

const StudentDashboard = () => {
  const { user, logout } = useAuth(); // Destructure logout from hook
  const [profile, setProfile] = useState({ name: 'Student' });
  const [stats, setStats] = useState({ average: 0, classes: 0, upcoming: 0, notifications: 0 });
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const currentDate = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  useEffect(() => {
    if (user?.uid) {
      fetchData();
    }
  }, [user?.uid]);

  const fetchData = async () => {
    if (!user?.uid) return;
    setLoading(true);
    setError('');
    try {
      // Profile
      try {
        const profDoc = await getDoc(doc(db, 'students', user.uid));
        setProfile(profDoc.exists() ? { ...profDoc.data(), name: profDoc.data().name || 'Student' } : { name: 'Student' });
      } catch (profErr) {
        console.error('Profile fetch error:', profErr);
        setProfile({ name: 'Student' });
      }

      // Assignments (fallback if collection missing)
      let assSnapshot;
      try {
        assSnapshot = await getDocs(collection(db, 'classes', 'defaultClass', 'assignments'));
      } catch (assErr) {
        console.error('Assignments fetch error:', assErr);
        assSnapshot = { docs: [] };
      }

      const assDocs = assSnapshot.docs || [];
      const upcoming = assDocs.filter(docSnap => {
        try {
          return new Date(docSnap.data().dueDate) > new Date();
        } catch {
          return false;
        }
      }).length;

      // Grades with Promise.all + try/catch per
      const gradePromises = assDocs.map(async (docSnap) => {
        try {
          const gradeDoc = await getDoc(doc(db, 'classes', 'defaultClass', 'assignments', docSnap.id, 'grades', user.uid));
          return gradeDoc.exists() ? (gradeDoc.data().earned || 0) / (docSnap.data().points || 1) : 0;
        } catch (gradeErr) {
          console.error('Grade fetch error for', docSnap.id, gradeErr);
          return 0;
        }
      });
      const grades = await Promise.all(gradePromises);
      const average = grades.length > 0 ? (grades.reduce((a, b) => a + b, 0) / grades.length * 100).toFixed(1) : 0;

      // Activities
      const recent = assDocs.slice(-3).map(docSnap => {
        try {
          return { ...docSnap.data(), id: docSnap.id };
        } catch {
          return null;
        }
      }).filter(Boolean);
      setActivities(recent);

      setStats({ average: parseFloat(average), classes: 1, upcoming, notifications: 0 });
      console.log('Dashboard data loaded:', { average, upcoming, recent: recent.length });
    } catch (err) {
      console.error('Overall fetch error:', err);
      setError('Failed to load dashboard. Check console or try refreshing.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="flex justify-center items-center h-screen bg-gray-100">Loading dashboard...</div>;

  if (error) return (
    <div className="flex justify-center items-center h-screen bg-gray-100">
      <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
        <p>{error}</p>
        <button onClick={fetchData} className="ml-2 bg-red-500 text-white px-2 py-1 rounded">Retry</button>
      </div>
    </div>
  );

  const getGradeColor = (grade) => {
    if (grade >= 90) return 'bg-green-100 text-green-800';
    if (grade >= 80) return 'bg-blue-100 text-blue-800';
    if (grade >= 70) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header with Logout */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Student Dashboard</h1>
        <button onClick={logout} className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600">Logout</button>
      </div>

      {/* Welcome Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold">Welcome back, {profile.name}!</h1>
        <p className="text-gray-600 mt-2">{currentDate}</p>
      </div>

      {/* Quick Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className={`p-6 rounded-lg shadow-md ${getGradeColor(stats.average)}`}>
          <ChartBarIcon className="h-8 w-8 mb-2" />
          <h3 className="text-lg font-semibold">GPA</h3>
          <p className="text-2xl">{stats.average}%</p>
        </div>
        <div className="p-6 bg-white rounded-lg shadow-md">
          <UserIcon className="h-8 w-8 mb-2" />
          <h3 className="text-lg font-semibold">Classes</h3>
          <p className="text-2xl">{stats.classes}</p>
        </div>
        <div className="p-6 bg-white rounded-lg shadow-md">
          <CalendarIcon className="h-8 w-8 mb-2" />
          <h3 className="text-lg font-semibold">Upcoming</h3>
          <p className="text-2xl">{stats.upcoming}</p>
        </div>
        <div className="p-6 bg-white rounded-lg shadow-md">
          <BellIcon className="h-8 w-8 mb-2" />
          <h3 className="text-lg font-semibold">Notifications</h3>
          <p className="text-2xl">{stats.notifications}</p>
        </div>
      </div>

      {/* Recent Activity Feed */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold mb-4">Recent Activity</h2>
        {activities.length > 0 ? (
          <ul className="space-y-4">
            {activities.map((act) => (
              <li key={act.id} className="border-l-4 border-blue-500 pl-4">
                <p className="font-semibold">{act.name || 'Unnamed Assignment'} - {new Date(act.dueDate || Date.now()).toLocaleDateString()}</p>
                <p className="text-sm text-gray-600">Grade: Pending</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-gray-500">No recent activity. Complete profile or wait for assignments.</p>
        )}
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-8">
        <Link to="/student/classes" className="p-4 bg-white rounded-lg shadow-md text-center hover:shadow-lg transition-shadow">View Classes</Link>
        <Link to="/student/assignments" className="p-4 bg-white rounded-lg shadow-md text-center hover:shadow-lg transition-shadow">Assignments</Link>
        <Link to="/student/notifications" className="p-4 bg-white rounded-lg shadow-md text-center hover:shadow-lg transition-shadow">Notifications</Link>
      </div>
    </div>
  );
};

export default StudentDashboard;