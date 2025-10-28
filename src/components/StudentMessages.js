// src/components/StudentMessages.js - Student version (send to teacher)
import React, { useState, useEffect } from 'react';
import { collection, addDoc, getDocs, serverTimestamp, query, orderBy } from 'firebase/firestore';
import { db } from '../services/firebase'; // Updated path
import { useAuth } from '../hooks/useAuth';
import { PaperAirplaneIcon, InboxIcon } from '@heroicons/react/24/outline';

const StudentMessagesComponent = () => { // Fixed: Renamed to match App.js import
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [newMsg, setNewMsg] = useState('');
  const [tab, setTab] = useState('inbox');
  const teacherId = 'default-teacher'; // MVP: Hardcoded, expand to select teacher

  useEffect(() => {
    if (!user) return;
    fetchMessages();
  }, [tab, user]);

  const fetchMessages = async () => {
    if (!user) return;
    const q = query(collection(db, `messages/${user.uid}-${teacherId}`), orderBy('timestamp'));
    const snapshot = await getDocs(q);
    setMessages(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  };

  const sendMessage = async () => {
    if (!newMsg.trim() || !user) return;
    await addDoc(collection(db, `messages/${user.uid}-${teacherId}`), {
      text: newMsg,
      senderId: user.uid,
      timestamp: serverTimestamp(),
      recipientId: teacherId,
    });
    setNewMsg('');
    fetchMessages();
  };

  if (!user) return <div className="flex justify-center items-center h-screen">Loading...</div>;

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Messages</h1>
      <div className="flex space-x-4 mb-6">
        <button onClick={() => setTab('inbox')} className={`flex items-center ${tab === 'inbox' ? 'border-b-2 border-blue-500' : ''}`}>
          <InboxIcon className="h-5 w-5 mr-1" /> Inbox
        </button>
        <button onClick={() => setTab('sent')} className={`flex items-center ${tab === 'sent' ? 'border-b-2 border-blue-500' : ''}`}>
          <PaperAirplaneIcon className="h-5 w-5 mr-1" /> Sent
        </button>
      </div>
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="space-y-4 mb-6 h-64 overflow-y-auto">
          {messages.filter(m => tab === 'inbox' ? m.senderId !== user.uid : m.senderId === user.uid).map((msg) => (
            <div key={msg.id} className={`p-3 rounded-lg ${msg.senderId === user.uid ? 'bg-blue-100 ml-auto' : 'bg-gray-100'}`}>
              <p>{msg.text}</p>
              <p className="text-sm text-gray-500">{msg.timestamp?.toDate().toLocaleTimeString()}</p>
            </div>
          ))}
        </div>
        <div className="flex">
          <input
            type="text"
            value={newMsg}
            onChange={(e) => setNewMsg(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 p-2 border rounded-l"
            onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
          />
          <button onClick={sendMessage} className="bg-blue-500 text-white px-4 rounded-r">Send</button>
        </div>
      </div>
    </div>
  );
};

export default StudentMessagesComponent;