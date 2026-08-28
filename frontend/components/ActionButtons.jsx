"use client";

import { Mic, Upload } from "lucide-react";
import { useAudio } from "../context/AudioContext";
import Recorder from "./common/Recorder";

export default function ActionButtons() {
  const { recording, setRecording, duration } = useAudio();

  return (
    <div className="space-y-6 mb-8">
      <div className="flex gap-8">
        {/* Start Recording Button */}
        <button
          onClick={() => setRecording(!recording)}
          className={`group flex-1 h-40 rounded-2xl flex flex-col items-center justify-center transition-all duration-300 relative overflow-hidden shadow-sm hover:shadow-xl
            ${recording
              ? "bg-red-50 border-2 border-red-200"
              : "bg-white border border-gray-100 hover:border-purple-200"
            }`}
        >
          <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-br ${recording ? "from-red-50 to-orange-50" : "from-purple-50 to-pink-50"}`}></div>

          <div className={`relative z-10 p-4 rounded-full mb-3 transition-colors duration-300 ${recording ? "bg-red-100 text-red-500" : "bg-purple-100 text-purple-600 group-hover:scale-110 group-hover:bg-purple-600 group-hover:text-white"}`}>
            <Mic size={32} />
          </div>

          <span className={`relative z-10 text-lg font-bold transition-colors ${recording ? "text-red-600" : "text-gray-700 group-hover:text-purple-700"}`}>
            {recording ? "Stop Recording" : "Start Recording"}
          </span>

          {recording && (
            <div className="relative z-10 flex items-center gap-2 mt-2">
              <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
              <span className="text-sm text-red-500 font-medium font-mono">
                {duration}s
              </span>
            </div>
          )}
        </button>

        {/* Upload Audio File Button */}
        <button className="group flex-1 h-40 bg-white border border-gray-100 rounded-2xl flex flex-col items-center justify-center transition-all duration-300 relative overflow-hidden shadow-sm hover:shadow-xl hover:border-blue-200">
          <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-br from-blue-50 to-cyan-50"></div>

          <div className="relative z-10 bg-blue-100 p-4 rounded-full mb-3 text-blue-600 group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white transition-all duration-300">
            <Upload size={32} />
          </div>
          <span className="relative z-10 text-lg font-bold text-gray-700 group-hover:text-blue-700 transition-colors">
            Upload Audio File
          </span>
        </button>
      </div>

      <Recorder />
    </div>
  );
}
