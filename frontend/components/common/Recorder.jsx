"use client";

import { useEffect, useRef } from "react";
import { useAudio } from "../../context/AudioContext";

export default function Recorder() {
  const {
    recording,
    setRecording,
    setAudioBlob,
    setDuration,
  } = useAudio();

  const recorderRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);

  useEffect(() => {
    if (!recording) return;

    async function start() {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);

      recorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (e) => {
        chunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        setAudioBlob(blob);
        chunksRef.current = [];
        setDuration(0);
      };

      mediaRecorder.start();

      timerRef.current = setInterval(() => {
        setDuration((d) => d + 1);
      }, 1000);
    }

    start();

    return () => {
      clearInterval(timerRef.current);
    };
  }, [recording]);

  useEffect(() => {
    if (!recording && recorderRef.current) {
      recorderRef.current.stop();
      recorderRef.current.stream.getTracks().forEach((t) => t.stop());
    }
  }, [recording]);

  return null;
}
