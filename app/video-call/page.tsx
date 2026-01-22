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

  return (
    <main className="h-screen w-screen bg-black relative">
      {/* Remote Video */}
      <video
        ref={remoteVideoRef}
        autoPlay
        playsInline
        className="absolute inset-0 w-full h-full object-cover"
      />
      {!mediaEnabled && (
  <div className="absolute inset-0 flex items-center justify-center bg-black/80 z-50">
    <button
      onClick={async () => {
        await webRTCService.current?.startLocalStream();
        setMediaEnabled(true);
      }}
      className="bg-green-600 px-6 py-4 rounded-xl text-white text-lg"
    >
      🎥 Enable Camera & Mic
    </button>
  </div>
)}

      {!remoteStream && (
        <div className="absolute inset-0 flex items-center justify-center text-white">
          Waiting for other user...
        </div>
      )}

      {/* Local Video */}
      {localStream && (
        <video
          ref={localVideoRef}
          autoPlay
          muted
          playsInline
          className="absolute top-4 right-4 w-40 h-56 rounded-xl object-cover border"
        />
      )}

      {/* Controls */}
      <div className="absolute bottom-6 w-full flex justify-center gap-4">
        <button
          onClick={() => webRTCService.current?.toggleMicrophone()}
          className="bg-gray-700 p-4 rounded-full"
        >
          🎤
        </button>

        <button
          onClick={() => webRTCService.current?.toggleCamera()}
          className="bg-gray-700 p-4 rounded-full"
        >
          📹
        </button>

        <button
          onClick={() => webRTCService.current?.endCall()}
          className="bg-red-600 p-4 rounded-full"
        >
          📞
        </button>

        <button
          onClick={() => setShowChat(!showChat)}
          className="bg-gray-700 p-4 rounded-full"
        >
          💬
        </button>
      </div>

      {/* Chat */}
      {showChat && (
        <div className="absolute bottom-24 left-4 right-4 bg-zinc-900 p-4 rounded-xl">
          <div className="h-40 overflow-y-auto text-white">
            {chatMessages.map((m, i) => (
              <div key={i}>
                <strong>{m.sender}</strong>: {m.message}
              </div>
            ))}
          </div>

          <div className="flex gap-2 mt-2">
            <input
              value={chatInput}
              onChange={e => setChatInput(e.target.value)}
              className="flex-1 rounded px-2"
              placeholder="Message"
            />
            <button onClick={sendMessage} className="bg-green-600 px-3 rounded">
              Send
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
