// src/components/StudentProfile.js - Cloudinary Upload
import React, { useState, useEffect } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from '../hooks/useAuth';
import { useDropzone } from 'react-dropzone'; // Re-add if removed: npm install react-dropzone
import { CameraIcon, CheckIcon } from '@heroicons/react/24/outline';

const StudentProfile = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState({ name: '', gradeLevel: '', studentId: '', profilePic: '' });
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Replace with YOUR Cloudinary details
  const CLOUDINARY_CLOUD_NAME = 'dugv7tzuw'; // e.g., 'dabc123'
  const UPLOAD_PRESET = 'profile_upload'; // Your preset name

  useEffect(() => {
    if (user?.uid) fetchProfile();
  }, [user?.uid]);

  const fetchProfile = async () => {
    const profDoc = await getDoc(doc(db, 'students', user.uid));
    if (profDoc.exists()) {
      setProfile(profDoc.data());
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { 'image/*': ['.png', '.jpg', '.jpeg', '.gif'] },
    onDrop: async (acceptedFiles) => {
      const file = acceptedFiles[0];
      if (!file) return;
      setUploading(true);
      try {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('upload_preset', UPLOAD_PRESET);
        formData.append('cloud_name', CLOUDINARY_CLOUD_NAME);

        const response = await fetch(
          `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
          { method: 'POST', body: formData }
        );
        const data = await response.json();
        if (data.secure_url) {
          setProfile({ ...profile, profilePic: data.secure_url });
          await saveProfile(); // Auto-save after upload
        } else {
          alert('Upload failed. Check console.');
        }
      } catch (err) {
        console.error('Upload error:', err);
        alert('Upload error. Try again.');
      } finally {
        setUploading(false);
      }
    },
  });

  const saveProfile = async () => {
    setSaving(true);
    try {
      await setDoc(doc(db, 'students', user.uid), profile, { merge: true });
      alert('Profile updated!');
    } catch (err) {
      console.error(err);
      alert('Save error.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Profile</h1>
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
        {/* Upload Area */}
        <div {...getRootProps()} className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer mb-6 transition-colors ${
          isDragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400'
        }`}>
          <input {...getInputProps()} />
          <CameraIcon className="h-12 w-12 mx-auto mb-2 text-gray-400" />
          <p className="text-gray-600 mb-2">{uploading ? 'Uploading...' : isDragActive ? 'Drop the image' : 'Drag & drop or click to upload profile picture'}</p>
          {uploading && <CheckIcon className="h-6 w-6 text-green-500 animate-spin mx-auto" />}
          {profile.profilePic && (
            <img 
              src={profile.profilePic} 
              alt="Profile" 
              className="mt-4 w-24 h-24 rounded-full object-cover mx-auto border-2 border-blue-500"
            />
          )}
        </div>

        {/* Editable Fields */}
        <div className="space-y-4">
          <input 
            type="text" 
            placeholder="Full Name" 
            value={profile.name} 
            onChange={(e) => setProfile({ ...profile, name: e.target.value })} 
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" 
          />
          <input 
            type="text" 
            placeholder="Grade Level (e.g., 10th)" 
            value={profile.gradeLevel} 
            onChange={(e) => setProfile({ ...profile, gradeLevel: e.target.value })} 
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" 
          />
          <input 
            type="text" 
            placeholder="Student ID" 
            value={profile.studentId} 
            onChange={(e) => setProfile({ ...profile, studentId: e.target.value })} 
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" 
          />
          <button 
            onClick={saveProfile} 
            disabled={saving || uploading}
            className="w-full bg-blue-500 text-white p-3 rounded-lg hover:bg-blue-600 disabled:opacity-50 font-semibold transition-colors"
          >
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default StudentProfile;