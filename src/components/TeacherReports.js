// src/components/TeacherReports.js - Fixed icon (use ArrowDownTrayIcon for download)
import React, { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'; // Added Legend
import { ArrowDownTrayIcon } from '@heroicons/react/24/outline';

const TeacherReports = () => {
  const [reportType, setReportType] = useState('grades');
  const mockGradeData = [
    { name: 'Quiz 1', grade: 85 },
    { name: 'Quiz 2', grade: 90 },
    { name: 'Test 1', grade: 78 },
  ];
  const mockAttendanceData = [
    { name: 'Week 1', present: 20, absent: 2 },
    { name: 'Week 2', present: 21, absent: 1 },
  ];

  const exportReport = () => {
    // Mock export (use jsPDF or csv for real)
    alert('Report exported as PDF/CSV!');
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Reports</h1>
      <div className="flex space-x-4 mb-6">
        <button onClick={() => setReportType('grades')} className={`px-4 py-2 rounded ${reportType === 'grades' ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}>Grades</button>
        <button onClick={() => setReportType('attendance')} className={`px-4 py-2 rounded ${reportType === 'attendance' ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}>Attendance</button>
      </div>
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold">{reportType === 'grades' ? 'Grade Reports' : 'Attendance Reports'}</h2>
          <button onClick={exportReport} className="flex items-center bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600">
            <ArrowDownTrayIcon className="h-5 w-5 mr-2" /> Export
          </button>
        </div>
        <ResponsiveContainer width="100%" height={300}>
          {reportType === 'grades' ? (
            <LineChart data={mockGradeData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend /> {/* Added */}
              <Line type="monotone" dataKey="grade" stroke="#8884d8" />
            </LineChart>
          ) : (
            <LineChart data={mockAttendanceData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend /> {/* Added */}
              <Line type="monotone" dataKey="present" stroke="#82ca9d" />
              <Line type="monotone" dataKey="absent" stroke="#ff7300" />
            </LineChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default TeacherReports;