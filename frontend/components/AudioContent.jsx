"use client";
import { createContext, useContext, useRef, useState } from "react";

const AudioCtx = createContext(null);

export function AudioProvider({ children }) {
  const [recording, setRecording] = useState(false);
  const [transcript, setTranscript] = useState("");

  const analyserRef = useRef(null);
  const dataArrayRef = useRef(null);
  const audioContextRef = useRef(null);
  const sourceRef = useRef(null);
  const recognitionRef = useRef(null);

  const startRecording = async () => {
    // 🎙 Mic waveform setup
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

    audioContextRef.current = new window.AudioContext();
    analyserRef.current = audioContextRef.current.createAnalyser();
    analyserRef.current.fftSize = 2048;

    sourceRef.current =
      audioContextRef.current.createMediaStreamSource(stream);
    sourceRef.current.connect(analyserRef.current);

    dataArrayRef.current = new Uint8Array(
      analyserRef.current.frequencyBinCount
    );

    // 🧠 Speech Recognition
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Speech Recognition not supported in this browser");
      return;
    }

    recognitionRef.current = new SpeechRecognition();
    recognitionRef.current.continuous = true;
    recognitionRef.current.interimResults = true;
    recognitionRef.current.lang = "en-US";

    recognitionRef.current.onresult = (event) => {
      let text = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        text += event.results[i][0].transcript;
      }
      setTranscript((prev) => prev + text);
    };

    recognitionRef.current.start();
    setTranscript("");
    setRecording(true);
  };

  const stopRecording = () => {
    recognitionRef.current?.stop();
    audioContextRef.current?.close();

    analyserRef.current = null;
    dataArrayRef.current = null;

    setRecording(false);
  };

  return (
    <AudioCtx.Provider
      value={{
        recording,
        transcript,
        startRecording,
        stopRecording,
        analyserRef,
        dataArrayRef,
      }}
    >
      {children}
    </AudioCtx.Provider>
  );
}

export const useAudio = () => useContext(AudioCtx);
