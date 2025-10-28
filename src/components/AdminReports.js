// src/components/AdminReports.js
import React, { useState, useEffect } from 'react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from '../hooks/useAuth';
import {
  ChartBarIcon,
  UserGroupIcon,
  AcademicCapIcon,
  DocumentTextIcon,
  ExclamationTriangleIcon,
  CalendarIcon,
} from '@heroicons/react/24/outline';

const AdminReports = () => {
  const { user } = useAuth();
  const [reportType, setReportType] = useState('overview');
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReport(reportType);
  }, [reportType]);

  const fetchReport = async (type) => {
    setLoading(true);
    try {
      let result = {};

      if (type === 'overview') {
        const [usersSnap, classesSnap, assignSnap, subSnap] = await Promise.all([
          getDocs(collection(db, 'users')),
          getDocs(collection(db, 'classes')),
          getDocs(collection(db, 'assignments')),
          getDocs(collection(db, 'submissions')),
        ]);

        const users = usersSnap.docs.map(d => d.data());
        const teachers = users.filter(u => u.role === 'teacher').length;
        const students = users.filter(u => u.role === 'student').length;

        const ungraded = subSnap.docs.filter(d => d.data().grade === null).length;

        result = {
          totalUsers: users.length,
          teachers,
          students,
          classes: classesSnap.size,
          assignments: assignSnap.size,
          ungradedSubmissions: ungraded,
          avgGrade: calculateAvgGrade(subSnap.docs),
        };
      }

      if (type === 'attendance') {
        const attendanceSnap = await getDocs(collection(db, 'attendance'));
        const records = attendanceSnap.docs.map(d => d.data());
        const totalDays = new Set(records.map(r => r.date)).size;
        const present = records.reduce((sum, r) => sum + Object.values(r).filter(v => v === true).length, 0);
        const totalPossible = records.reduce((sum, r) => sum + Object.keys(r).filter(k => k !== 'date').length, 0);
        result = {
          totalDays,
          present,
          absent: totalPossible - present,
          attendanceRate: totalPossible > 0 ? ((present / totalPossible) * 100).toFixed(1) : 0,
        };
      }

      if (type === 'grades') {
        const subSnap = await getDocs(collection(db, 'submissions'));
        const grades = subSnap.docs
          .map(d => d.data().grade)
          .filter(g => g !== null && g !== undefined);
        const avg = grades.length > 0 ? (grades.reduce((a, b) => a + b, 0) / grades.length).toFixed(1) : 0;
        const distribution = {
          A: grades.filter(g => g >= 90).length,
          B: grades.filter(g => g >= 80 && g < 90).length,
          C: grades.filter(g => g >= 70 && g < 80).length,
          D: grades.filter(g => g >= 60 && g < 70).length,
          F: grades.filter(g => g < 60).length,
        };
        result = { totalGraded: grades.length, avgGrade: avg, distribution };
      }

      setData(result);
    } catch (err) {
      console.error('Report error:', err);
    } finally {
      setLoading(false);
    }
  };

  const calculateAvgGrade = (subDocs) => {
    const grades = subDocs
      .map(d => d.data().grade)
      .filter(g => g !== null && g !== undefined);
    return grades.length > 0 ? (grades.reduce((a, b) => a + b, 0) / grades.length).toFixed(1) : 'N/A';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl">Generating report...</div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Reports</h1>
        <p className="text-sm text-gray-600 mt-1">System-wide analytics and insights</p>
      </div>

      {/* Report Type Selector */}
      <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
        <div className="flex flex-wrap gap-3">
          {[
            { id: 'overview', label: 'Overview', icon: ChartBarIcon },
            { id: 'attendance', label: 'Attendance', icon: CalendarIcon },
            { id: 'grades', label: 'Grades', icon: DocumentTextIcon },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setReportType(id)}
              className={`flex items-center space-x-2 px-5 py-3 rounded-lg font-medium transition-all ${
                reportType === id
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Report Content */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {reportType === 'overview' && (
          <>
            <StatCard icon={UserGroupIcon} label="Total Users" value={data.totalUsers} color="blue" />
            <StatCard icon={AcademicCapIcon} label="Teachers" value={data.teachers} color="green" />
            <StatCard icon={UserGroupIcon} label="Students" value={data.students} color="indigo" />
            <StatCard icon={DocumentTextIcon} label="Classes" value={data.classes} color="purple" />
            <StatCard icon={ChartBarIcon} label="Assignments" value={data.assignments} color="yellow" />
            <StatCard icon={ExclamationTriangleIcon} label="Ungraded" value={data.ungradedSubmissions} color="red" />
            <div className="md:col-span-2 lg:col-span-3">
              <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-lg font-semibold mb-2">Average Grade</h3>
                <p className="text-4xl font-bold text-green-600">{data.avgGrade}%</p>
              </div>
            </div>
          </>
        )}

        {reportType === 'attendance' && (
          <>
            <StatCard icon={CalendarIcon} label="Days Recorded" value={data.totalDays} color="blue" />
            <StatCard icon={UserGroupIcon} label="Present" value={data.present} color="green" />
            <StatCard icon={ExclamationTriangleIcon} label="Absent" value={data.absent} color="red" />
            <div className="md:col-span-2 lg:col-span-3">
              <div className="bg-white p-6 rounded-lg shadow text-center">
                <h3 className="text-lg font-semibold mb-2">Attendance Rate</h3>
                <p className="text-5xl font-bold text-blue-600">{data.attendanceRate}%</p>
              </div>
            </div>
          </>
        )}

        {reportType === 'grades' && (
          <>
            <StatCard icon={DocumentTextIcon} label="Total Graded" value={data.totalGraded} color="blue" />
            <StatCard icon={ChartBarIcon} label="Average Grade" value={`${data.avgGrade}%`} color="green" />
            <div className="md:col-span-2 lg:col-span-3 space-y-4">
              <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-lg font-semibold mb-4">Grade Distribution</h3>
                <div className="space-y-3">
                  {Object.entries(data.distribution || {}).map(([letter, count]) => (
                    <div key={letter} className="flex justify-between items-center">
                      <span className="font-medium">{letter}</span>
                      <div className="flex-1 mx-3 bg-gray-200 rounded-full h-6 relative overflow-hidden">
                        <div
                          className={`absolute inset-y-0 left-0 ${getGradeColor(letter)}`}
                          style={{ width: `${data.totalGraded > 0 ? (count / data.totalGraded) * 100 : 0}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium w-12 text-right">{count}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

const StatCard = ({ icon: Icon, label, value, color }) => (
  <div className="bg-white p-6 rounded-lg shadow-sm">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm text-gray-600">{label}</p>
        <p className="text-3xl font-bold mt-1">{value}</p>
      </div>
      <Icon className={`h-10 w-10 text-${color}-600`} />
    </div>
  </div>
);

const getGradeColor = (letter) => {
  const colors = { A: 'bg-green-500', B: 'bg-blue-500', C: 'bg-yellow-500', D: 'bg-orange-500', F: 'bg-red-500' };
  return colors[letter] || 'bg-gray-500';
};

export default AdminReports;