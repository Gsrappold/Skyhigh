// New src/components/StudentNotifications.js - Notification center
import React, { useState, useEffect } from 'react';
import { collection, getDocs, doc, updateDoc, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from '../hooks/useAuth';
import { BellIcon } from '@heroicons/react/24/outline';

const StudentNotifications = () => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNotifications();
  }, [user?.uid]);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const snapshot = await getDocs(collection(db, 'students', user.uid, 'notifications'));
      setNotifications(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data(), read: doc.data().read || false })));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const markRead = async (id) => {
    await updateDoc(doc(db, 'students', user.uid, 'notifications', id), { read: true });
    setNotifications(nots => nots.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const addDemoNotif = async () => {
    await addDoc(collection(db, 'students', user.uid, 'notifications'), {
      message: 'New grade posted!',
      timestamp: serverTimestamp(),
      read: false,
    });
    fetchNotifications();
  };

  if (loading) return <div className="flex justify-center items-center h-screen">Loading...</div>;

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold flex items-center"><BellIcon className="h-8 w-8 mr-2" /> Notifications</h1>
        <button onClick={addDemoNotif} className="bg-blue-500 text-white px-4 py-2 rounded">Add Demo</button>
      </div>
      <div className="bg-white rounded-lg shadow-md">
        {notifications.map((notif) => (
          <div key={notif.id} className={`p-4 border-b ${notif.read ? 'bg-gray-50' : 'bg-blue-50'}`}>
            <p className={`font-semibold ${notif.read ? '' : 'font-bold'}`}>{notif.message}</p>
            <p className="text-sm text-gray-500">{notif.timestamp?.toDate().toLocaleString()}</p>
            {!notif.read && <button onClick={() => markRead(notif.id)} className="text-blue-600 text-sm">Mark Read</button>}
          </div>
        ))}
        {notifications.length === 0 && <p className="p-4 text-center text-gray-500">No notifications.</p>}
      </div>
    </div>
  );
};

export default StudentNotifications;