"use client";

import { createContext, useContext, useState } from "react";

const AudioContext = createContext(null);

export function AudioProvider({ children }) {
  const [recording, setRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState(null);
  const [duration, setDuration] = useState(0);

  return (
    <AudioContext.Provider
      value={{
        recording,
        setRecording,
        audioBlob,
        setAudioBlob,
        duration,
        setDuration,
      }}
    >
      {children}
    </AudioContext.Provider>
  );
}

export function useAudio() {
  const context = useContext(AudioContext);
  if (!context) {
    throw new Error("useAudio must be used within AudioProvider");
  }
  return context;
}
