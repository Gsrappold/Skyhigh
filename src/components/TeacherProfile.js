// src/components/TeacherProfile.js - Profile setup
import React, { useState, useEffect } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from '../hooks/useAuth';
import { useDropzone } from 'react-dropzone';
import { CameraIcon } from '@heroicons/react/24/outline';

const TeacherProfile = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState({ name: '', subjects: '', profilePic: '' });
  const [saving, setSaving] = useState(false);

  // Cloudinary config
  const CLOUDINARY_CLOUD_NAME = 'YOUR_CLOUD_NAME'; // Replace
  const UPLOAD_PRESET = 'profile_upload';

  useEffect(() => {
    if (user?.uid) fetchProfile();
  }, [user?.uid]);

  const fetchProfile = async () => {
    const profDoc = await getDoc(doc(db, 'teachers', user.uid));
    if (profDoc.exists()) setProfile(profDoc.data());
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { 'image/*': [] },
    onDrop: async (acceptedFiles) => {
      const file = acceptedFiles[0];
      if (!file) return;
      setSaving(true);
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
          await saveProfile();
        }
      } catch (err) {
        console.error(err);
      } finally {
        setSaving(false);
      }
    },
  });

  const saveProfile = async () => {
    setSaving(true);
    try {
      await setDoc(doc(db, 'teachers', user.uid), profile, { merge: true });
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Profile</h1>
      <div className="bg-white rounded-lg shadow-md p-6">
        <div {...getRootProps()} className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer mb-6 ${isDragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300'}`}>
          <input {...getInputProps()} />
          <CameraIcon className="h-12 w-12 mx-auto mb-2 text-gray-400" />
          <p className="text-gray-600">Drag & drop or click to upload photo</p>
          {profile.profilePic && <img src={profile.profilePic} alt="Profile" className="mt-4 w-24 h-24 rounded-full object-cover mx-auto" />}
        </div>
        <div className="space-y-4">
          <input type="text" placeholder="Name" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500" />
          <input type="text" placeholder="Subjects (e.g., Math, Science)" value={profile.subjects} onChange={(e) => setProfile({ ...profile, subjects: e.target.value })} className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500" />
          <button onClick={saveProfile} disabled={saving} className="w-full bg-blue-500 text-white p-3 rounded-lg hover:bg-blue-600 disabled:opacity-50">Save Profile</button>
        </div>
      </div>
    </div>
  );
};

export default TeacherProfile;