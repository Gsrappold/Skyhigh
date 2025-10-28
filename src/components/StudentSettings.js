// New src/components/StudentSettings.js - Settings
import React, { useState } from 'react';
import { updatePassword, reauthenticateWithCredential, EmailAuthProvider } from 'firebase/auth'; // Fixed: Added reauth imports
import { auth } from '../services/firebase'; // Updated path
import { useAuth } from '../hooks/useAuth';
import { MoonIcon, SunIcon } from '@heroicons/react/24/outline';

const StudentSettings = () => {
  const { user } = useAuth();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [darkMode, setDarkMode] = useState(localStorage.getItem('darkMode') === 'true');

  const toggleDarkMode = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    localStorage.setItem('darkMode', newMode);
    document.documentElement.classList.toggle('dark', newMode);
  };

  const changePassword = async () => {
    setError('');
    setSuccess('');
    if (!currentPassword || !newPassword) {
      setError('Both passwords required.');
      return;
    }
    try {
      const credential = EmailAuthProvider.credential(user.email, currentPassword);
      await reauthenticateWithCredential(user, credential); // Fixed: Reauth first
      await updatePassword(user, newPassword);
      setSuccess('Password updated!');
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      setError(err.message || 'Update failed. Try logging in again.');
    }
  };

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Settings</h1>
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 space-y-6">
        {/* Dark Mode */}
        <div className="flex justify-between items-center">
          <span>Dark Mode</span>
          <button onClick={toggleDarkMode} className="p-2 rounded-full bg-gray-200">
            {darkMode ? <SunIcon className="h-5 w-5" /> : <MoonIcon className="h-5 w-5" />}
          </button>
        </div>

        {/* Change Password */}
        <div>
          <h3 className="font-semibold mb-2">Change Password</h3>
          <input type="password" placeholder="Current Password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="w-full p-2 border rounded mb-2" />
          <input type="password" placeholder="New Password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="w-full p-2 border rounded mb-2" />
          <button onClick={changePassword} className="bg-blue-500 text-white px-4 py-2 rounded">Update</button>
          {error && <p className="text-red-500 mt-2">{error}</p>}
          {success && <p className="text-green-500 mt-2">{success}</p>}
        </div>

        {/* Notification Prefs */}
        <div className="space-y-2">
          <label className="flex items-center">
            <input type="checkbox" className="mr-2" defaultChecked /> Email Notifications
          </label>
          <label className="flex items-center">
            <input type="checkbox" className="mr-2" defaultChecked /> In-App Alerts
          </label>
        </div>
      </div>
    </div>
  );
};

export default StudentSettings;