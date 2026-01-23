"use client";

import { useEffect, useRef, useState } from "react";
import WebRTCService from "@/context/WebRTCService";
import { ChatMessage } from "@/types";

const SIGNALING_SERVER = "https://webrtc-signaling-server-kxvr.onrender.com";

interface VideoCallPageProps {
  roomId: string;
  userId: string;
  onLeave: () => void;
}
export default function VideoCallPage({
  roomId,
  userId,
  onLeave,
}: VideoCallPageProps) {
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  const webRTCService = useRef<WebRTCService | null>(null);
  const [mediaEnabled, setMediaEnabled] = useState(false);

  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [showChat, setShowChat] = useState(false);
  const [isMicOn, setIsMicOn] = useState(true);
  const [isCamOn, setIsCamOn] = useState(true);

  useEffect(() => {
    if (typeof window === "undefined") return;

    webRTCService.current = new WebRTCService();

    webRTCService.current.initialize(
      SIGNALING_SERVER,
      roomId,
      userId,
      {
        onLocalStream: stream => {
          setLocalStream(stream);
          if (localVideoRef.current) {
            localVideoRef.current.srcObject = stream;
          }
        },

        onRemoteStream: stream => {
          setRemoteStream(stream);
          setIsConnected(true);
          if (remoteVideoRef.current) {
            remoteVideoRef.current.srcObject = stream;
          }
        },

        onConnectionStateChange: state => {
          console.log("Connection:", state);
        },

        onChatMessage: msg => {
          setChatMessages(prev => [...prev, msg]);
          if (!showChat) setShowChat(true); // Auto-open chat
        },

        onRoomUpdate: () => { },
        onCallEvents: () => { },
      }
    );

    return () => {
      webRTCService.current?.disconnect();
    };
  }, []);

  const sendMessage = () => {
    if (!chatInput.trim()) return;
    webRTCService.current?.sendChatMessage(chatInput);
    setChatInput("");
  };

  const toggleMic = () => {
    webRTCService.current?.toggleMicrophone();
    setIsMicOn(prev => !prev);
  };

  const toggleCam = () => {
    webRTCService.current?.toggleCamera();
    setIsCamOn(prev => !prev);
  };

  return (
    <main className="h-screen w-screen bg-zinc-950 relative overflow-hidden flex flex-col items-center justify-center">
      {/* Remote Video */}
      <div className="absolute inset-0 z-0">
        <video
          ref={remoteVideoRef}
          autoPlay
          playsInline
          className="w-full h-full object-cover"
        />
        {!remoteStream && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-950/80 backdrop-blur-sm z-10 transition-all">
            <div className="w-20 h-20 rounded-full border-2 border-white/20 border-t-white animate-spin mb-6"></div>
            <p className="text-xl font-medium text-white tracking-tight">Waiting for peer connection...</p>
            <p className="text-sm text-zinc-500 mt-3 uppercase tracking-wider">Room ID: <span className="text-white font-mono bg-white/10 px-2 py-1 rounded ml-1">{roomId}</span></p>
          </div>
        )}
      </div>

      {/* Enable Media Prompt */}
      {!mediaEnabled && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md">
          <div className="glass p-8 rounded-2xl max-w-sm text-center border border-white/10">
            <h2 className="text-2xl font-bold text-white mb-3 tracking-tight">Join Call</h2>
            <p className="text-zinc-500 mb-8 text-sm">Please enable your camera and microphone to start.</p>
            <button
              onClick={async () => {
                await webRTCService.current?.startLocalStream();
                setMediaEnabled(true);
              }}
              className="w-full bg-white text-black hover:bg-zinc-200 py-3.5 rounded-xl font-bold transition-all"
            >
              Enable Camera & Mic
            </button>
          </div>
        </div>
      )}

      {/* Local Video - Floating */}
      {localStream && (
        <div className="absolute top-6 right-6 w-48 h-36 md:w-64 md:h-48 rounded-xl overflow-hidden shadow-2xl border border-white/10 z-20 transition-all hover:scale-[1.02]">
          <video
            ref={localVideoRef}
            autoPlay
            muted
            playsInline
            className="w-full h-full object-cover transform scale-x-[-1]" // Mirror effect
          />
          <div className="absolute bottom-2 left-2 text-[10px] font-bold text-black bg-white/90 px-2 py-0.5 rounded backdrop-blur-sm uppercase tracking-wide">
            You
          </div>
        </div>
      )}

      {/* Controls Bar */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex items-center gap-4 z-30">
        <div className="bg-black/40 backdrop-blur-xl border border-white/5 px-6 py-3 rounded-full flex items-center gap-4 shadow-2xl">
          <button
            onClick={toggleMic}
            className={`p-4 rounded-full transition-all ${isMicOn ? 'bg-white/5 hover:bg-white/10 text-white' : 'bg-red-500 text-white hover:bg-red-600'}`}
          >
            {isMicOn ? (
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" /><path d="M19 10v2a7 7 0 0 1-14 0v-2" /><line x1="12" x2="12" y1="19" y2="22" /></svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="2" x2="22" y1="2" y2="22" /><path d="M18.89 13.23A7.12 7.12 0 0 0 19 12v-2" /><path d="M5 10v2a7 7 0 0 0 12 5" /><path d="M15 9.34V5a3 3 0 0 0-5.68-1.33" /><line x1="12" x2="12" y1="19" y2="22" /></svg>
            )}
          </button>

          <button
            onClick={toggleCam}
            className={`p-4 rounded-full transition-all ${isCamOn ? 'bg-white/5 hover:bg-white/10 text-white' : 'bg-red-500 text-white hover:bg-red-600'}`}
          >
            {isCamOn ? (
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M23 7l-7 5 7 5V7z" /><rect x="1" y="5" width="15" height="14" rx="2" ry="2" /></svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 16v1a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2m5.66 0H14a2 2 0 0 1 2 2v3.34l1 1L23 7v10" /><line x1="1" x2="23" y1="1" y2="23" /></svg>
            )}
          </button>

          <button
            onClick={() => setShowChat(!showChat)}
            className={`p-4 rounded-full transition-all ${showChat ? 'bg-white text-black' : 'bg-white/5 hover:bg-white/10 text-white'}`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>
          </button>

          <div className="w-px h-8 bg-white/10 mx-1"></div>

          <button
            onClick={() => {
              // 1. Service Cleanup
              webRTCService.current?.endCall();

              // 2. React State Cleanup
              if (localStream) {
                localStream.getTracks().forEach(track => {
                  track.stop();
                  track.enabled = false;
                });
              }

              // 3. direct Video Element Cleanup (Source of Truth)
              if (localVideoRef.current && localVideoRef.current.srcObject) {
                const stream = localVideoRef.current.srcObject as MediaStream;
                stream.getTracks().forEach(track => {
                  track.stop();
                  track.enabled = false;
                });
              }

              onLeave();
              setMediaEnabled(false);
            }}
            className="p-4 rounded-full bg-red-600 hover:bg-red-700 text-white transition-all hover:scale-105"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.68 13.31a16 16 0 0 0 3.41 2.6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7 2 2 0 0 1 1.72 2v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.42 19.42 0 0 1-3.33-2.67m-2.67-3.34a19.79 19.79 0 0 1-3.07-8.63A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91" /><line x1="23" x2="1" y1="1" y2="23" /></svg>
          </button>
        </div>
      </div>

      {/* Chat Sidebar */}
      <div
        className={`absolute top-0 right-0 h-full w-80 bg-black/90 backdrop-blur-xl border-l border-white/10 z-30 transition-transform duration-300 ease-in-out transform ${showChat ? 'translate-x-0' : 'translate-x-full'}`}
      >
        <div className="flex flex-col h-full">
          <div className="p-4 border-b border-white/5 flex justify-between items-center">
            <h3 className="text-white font-semibold">Messages</h3>
            <button onClick={() => setShowChat(false)} className="text-zinc-500 hover:text-white transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {chatMessages.length === 0 ? (
              <div className="text-center text-zinc-600 mt-10 text-xs uppercase tracking-wider">No messages yet</div>
            ) : (
              chatMessages.map((m, i) => (
                <div key={i} className={`flex flex-col ${m.sender === 'You' ? 'items-end' : 'items-start'}`}>
                  <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${m.sender === 'You'
                    ? 'bg-white text-black rounded-br-none'
                    : 'bg-zinc-800 text-zinc-200 rounded-bl-none'
                    }`}>
                    {m.message}
                  </div>
                  <span className="text-[10px] text-zinc-600 mt-1 uppercase tracking-wider">{m.sender}</span>
                </div>
              ))
            )}
          </div>

          <div className="p-4 border-t border-white/5">
            <div className="flex gap-2">
              <input
                value={chatInput}
                onChange={e => setChatInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && sendMessage()}
                className="flex-1 bg-zinc-900 border border-white/5 rounded-xl px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-white/20 text-sm"
                placeholder="Type a message..."
              />
              <button
                onClick={sendMessage}
                className="bg-white hover:bg-zinc-200 text-black p-3 rounded-xl transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
