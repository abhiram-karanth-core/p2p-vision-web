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
    <main className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      {/* Subtle background glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-white/[0.02] rounded-full blur-[100px] pointer-events-none"></div>

      <div className="glass p-8 rounded-3xl shadow-2xl w-full max-w-md backdrop-blur-2xl border border-white/5 relative z-10">
        <h1 className="text-4xl font-bold text-center mb-3 text-white tracking-tight">
          P2P Vision
        </h1>
        <p className="text-center text-zinc-500 mb-10 text-sm tracking-wide uppercase">
          Secure • Direct • Premium
        </p>

        <div className="space-y-6">
          <div className="group">
            <label className="block text-xs font-medium text-zinc-500 mb-2 uppercase tracking-wider ml-1">Display Name</label>
            <div className="flex gap-2">
              <input
                value={userId}
                onChange={e => setUserId(e.target.value)}
                placeholder="Enter your name"
                className="flex-1 bg-zinc-900/50 border border-white/10 rounded-xl px-4 py-3.5 text-white placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-white/20 transition-all"
              />
              <button
                onClick={generateRandomUser}
                className="bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white border border-white/5 px-4 rounded-xl transition-all text-sm font-medium"
              >
                Random
              </button>
            </div>
          </div>

          <div className="group">
            <label className="block text-xs font-medium text-zinc-500 mb-2 uppercase tracking-wider ml-1">Room ID</label>
            <div className="flex gap-2">
              <input
                value={roomId}
                onChange={e => setRoomId(e.target.value)}
                placeholder="Enter room ID"
                className="flex-1 bg-zinc-900/50 border border-white/10 rounded-xl px-4 py-3.5 text-white placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-white/20 transition-all"
              />
              <button
                onClick={generateRandomRoom}
                className="bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white border border-white/5 px-4 rounded-xl transition-all text-sm font-medium"
              >
                Generate
              </button>
            </div>
          </div>

          <button
            onClick={joinCall}
            className="w-full bg-white text-black hover:bg-zinc-200 py-4 rounded-xl font-bold shadow-xl shadow-white/5 transition-all transform hover:scale-[1.01] active:scale-[0.99] mt-4"
          >
            Start Video Call
          </button>
        </div>

        <div className="mt-10 pt-6 border-t border-white/5 text-sm text-zinc-500">
          <div className="grid grid-cols-4 gap-2 text-[10px] text-zinc-600 uppercase tracking-wider text-center">
            <div className="bg-white/[0.02] p-2 rounded-lg">Name</div>
            <div className="bg-white/[0.02] p-2 rounded-lg">Room</div>
            <div className="bg-white/[0.02] p-2 rounded-lg">Share</div>
            <div className="bg-white/[0.02] p-2 rounded-lg">Join</div>
          </div>
        </div>
      </div>
    </main>
  );
}
