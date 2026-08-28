"use client";
import { useAudio } from "../context/AudioContext";

export default function LiveTranscript() {
  const { transcript, recording } = useAudio();

  if (!recording && !transcript) return null;

  return (
    <div className="bg-white rounded-3xl shadow-xl p-6 animate-fadeUp">
      <h3 className="text-xl font-bold mb-3">📝 Live Transcript</h3>

      <div className="min-h-[120px] p-4 rounded-xl bg-slate-100 text-gray-800">
        {transcript || "Listening..."}
      </div>
    </div>
  );
}
