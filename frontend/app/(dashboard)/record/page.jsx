"use client";
import React, { useState, useEffect, useRef } from 'react';
import { Mic, Square, Loader2 } from 'lucide-react';

export default function RecordPage() {
    const [isRecording, setIsRecording] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [duration, setDuration] = useState(0);
    const [liveTranscript, setLiveTranscript] = useState("");
    
    // MediaRecorder Refs from User PRD
    const mediaRecorderRef = useRef(null);
    const audioChunksRef = useRef([]);

    // Logic Refs
    const audioContextRef = useRef(null);
    const processorRef = useRef(null);
    const streamRef = useRef(null);
    const socketRef = useRef(null);
    const liveTranscriptRef = useRef("");

    useEffect(() => {
        liveTranscriptRef.current = liveTranscript;
    }, [liveTranscript]);

    useEffect(() => {
        let interval;
        if (isRecording) {
            interval = setInterval(() => setDuration(d => d + 1), 1000);
        }
        return () => clearInterval(interval);
    }, [isRecording]);

    const formatTime = (s) => {
        const mins = Math.floor(s / 60);
        const secs = s % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const cleanup = () => {
        if (processorRef.current) processorRef.current.disconnect();
        if (audioContextRef.current) audioContextRef.current.close();
        if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
        if (socketRef.current) socketRef.current.close();
    };

    const startRecording = async () => {
        try {
            console.log("Recording started");
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            streamRef.current = stream;

            // 1. MediaRecorder logic from PRD
            const mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
            mediaRecorderRef.current = mediaRecorder;
            audioChunksRef.current = [];

            mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    audioChunksRef.current.push(event.data);
                    console.log("Chunk received");
                }
            };

            // 2. WebSocket Logic for Live Preview
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            audioContextRef.current = audioContext;
            const socket = new WebSocket('ws://127.0.0.1:8000/api/v1/audio/ws/transcribe');
            socketRef.current = socket;

            socket.onopen = () => {
                mediaRecorder.start();
                setIsRecording(true);
                setLiveTranscript("");
                setDuration(0);

                const source = audioContext.createMediaStreamSource(stream);
                const processor = audioContext.createScriptProcessor(4096, 1, 1);
                processorRef.current = processor;

                processor.onaudioprocess = (e) => {
                    const inputData = e.inputBuffer.getChannelData(0);
                    // Simple peak detection to only send audio with sound
                    let peak = 0;
                    for(let i=0; i<inputData.length; i++) if(Math.abs(inputData[i]) > peak) peak = Math.abs(inputData[i]);
                    
                    if (peak > 0.01 && socket.readyState === WebSocket.OPEN) {
                        // Cast to Int16 for faster transport if needed, or stick to Float32
                        socket.send(inputData.buffer);
                        console.log("Chunk sent to socket");
                    }
                };
                source.connect(processor);
                processor.connect(audioContext.destination);
            };

            socket.onmessage = (event) => {
                const data = JSON.parse(event.data);
                if (data.text) {
                    setLiveTranscript(prev => prev + data.text);
                    console.log("Transcript received: " + data.text);
                }
            };

        } catch (err) {
            console.error("Mic error:", err);
            alert("Error: " + err.message);
        }
    };

    const stopRecording = async () => {
        setIsRecording(false);
        setIsSaving(true);

        if (socketRef.current) socketRef.current.send("end");

        const mediaRecorder = mediaRecorderRef.current;
        if (mediaRecorder && mediaRecorder.state !== 'inactive') {
            const audioFile = await new Promise((resolve) => {
                mediaRecorder.onstop = () => {
                    const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
                    const file = new File([audioBlob], "recording.webm", { type: 'audio/webm' });
                    resolve(file);
                };
                mediaRecorder.stop();
            });

            console.log("Audio file created, size:", audioFile.size);
            
            // Upload Logic from PRD
            const formData = new FormData();
            formData.append("audio", audioFile);
            formData.append("transcript", liveTranscriptRef.current || "[No speech detected]");
            formData.append("duration", formatTime(duration));

            try {
                const res = await fetch("/api/save-recording", {
                    method: "POST",
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('token')}`
                    },
                    body: formData,
                });

                if (res.ok) {
                    console.log("Save successful");
                    window.location.href = '/dashboard';
                } else {
                    const errorData = await res.json();
                    alert("Error saving: " + (errorData.detail || "Server error"));
                }
            } catch (err) {
                console.error("Upload error:", err);
                alert("Upload failed.");
            } finally {
                cleanup();
                setIsSaving(false);
            }
        }
    };

    if (isSaving) {
        return (
            <div className="h-full flex flex-col items-center justify-center space-y-4">
                <Loader2 className="w-12 h-12 text-vb-primary animate-spin" />
                <h2 className="text-xl font-bold text-white">Saving Audio & Transcript...</h2>
            </div>
        );
    }

    return (
        <div className="h-full flex flex-col items-center justify-center max-w-4xl mx-auto space-y-10 py-10">
            <div className={`px-6 py-2 rounded-full text-sm font-bold border transition-all ${isRecording ? 'bg-red-500/20 text-red-500 border-red-500/40 animate-pulse' : 'bg-white/5 text-gray-500 border-white/10'}`}>
                {isRecording ? '• RECORDING LIVE' : 'VOICE READY'}
            </div>

            <div className="text-7xl font-mono font-bold text-white tabular-nums tracking-tighter">
                {formatTime(duration)}
            </div>

            <button
                onClick={isRecording ? stopRecording : startRecording}
                className={`w-40 h-40 rounded-full flex items-center justify-center transition-all duration-500 shadow-2xl ${isRecording ? 'bg-red-500 shadow-red-500/50 hover:scale-95' : 'bg-gradient-to-r from-vb-primary to-purple-600 shadow-vb-primary/50 hover:scale-110'}`}
            >
                {isRecording ? <Square size={48} className="text-white fill-current" /> : <Mic size={64} className="text-white" />}
            </button>

            <div className="w-full space-y-4">
                <p className="text-xs text-gray-500 uppercase tracking-widest text-center font-bold">Live Transcript Preview</p>
                <div className="min-h-[150px] p-8 rounded-3xl border border-white/5 bg-white/5 text-gray-300 text-lg leading-relaxed shadow-inner">
                    {liveTranscript || (isRecording ? "Listening..." : "Your speech will appear here automatically...")}
                </div>
            </div>
        </div>
    );
}
