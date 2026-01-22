"use client";

import { useState } from "react";
import VideoCallPage from "./video-call/page";

export default function Home() {
  const [isInCall, setIsInCall] = useState(false);
  const [roomId, setRoomId] = useState("");
  const [userId, setUserId] = useState("");

  const joinCall = () => {
    if (!roomId.trim()) {
      window.alert("Please enter a room ID");
      return;
    }
    if (!userId.trim()) {
      window.alert("Please enter your name");
      return;
    }
    setIsInCall(true);
  };

  const generateRandomRoom = () => {
    setRoomId("room-" + Math.random().toString(36).substring(2, 8));
  };

  const generateRandomUser = () => {
    setUserId("user-" + Math.random().toString(36).substring(2, 8));
  };

  if (isInCall) {
    return (
      <VideoCallPage roomId={roomId} userId={userId} onLeave={() => setIsInCall(false)} />
    );
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md">
        <h1 className="text-2xl font-bold text-center mb-2">
          WebRTC Video Call
        </h1>
        <p className="text-center text-gray-600 mb-6">
          Enter details to join a video call
        </p>

        <div className="mb-4">
          <label className="block font-medium mb-1">Your Name</label>
          <div className="flex gap-2">
            <input
              value={userId}
              onChange={e => setUserId(e.target.value)}
              placeholder="Enter your name"
              className="flex-1 border rounded px-3 py-2"
            />
            <button
              onClick={generateRandomUser}
              className="bg-blue-500 text-white px-3 rounded"
            >
              Random
            </button>
          </div>
        </div>

        <div className="mb-6">
          <label className="block font-medium mb-1">Room ID</label>
          <div className="flex gap-2">
            <input
              value={roomId}
              onChange={e => setRoomId(e.target.value)}
              placeholder="Enter room ID"
              className="flex-1 border rounded px-3 py-2"
            />
            <button
              onClick={generateRandomRoom}
              className="bg-blue-500 text-white px-3 rounded"
            >
              Generate
            </button>
          </div>
        </div>

        <button
          onClick={joinCall}
          className="w-full bg-green-500 text-white py-3 rounded-lg font-bold"
        >
          📹 Join Video Call
        </button>

        <div className="mt-6 text-sm text-gray-600">
          <p className="font-semibold mb-1">How to use:</p>
          <p>1. Enter your name</p>
          <p>2. Enter or generate a room ID</p>
          <p>3. Share the room ID</p>
          <p>4. Both users join the same room</p>
        </div>

        <p className="mt-4 text-xs text-center text-gray-400">
          Connected to: https://your-app-name.onrender.com
        </p>
      </div>
    </main>
  );
}
