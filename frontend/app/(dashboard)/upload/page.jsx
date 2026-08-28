"use client";
import React, { useState, useRef } from 'react';
import { UploadCloud, FileAudio, CheckCircle2, Loader2, ArrowRight } from 'lucide-react';
import Button from '@/components/ui/Button';

export default function UploadPage() {
    const [file, setFile] = useState(null);
    const [isDragging, setIsDragging] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [transcript, setTranscript] = useState("");
    const fileInputRef = useRef(null);

    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = () => {
        setIsDragging(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);
        const droppedFile = e.dataTransfer.files[0];
        validateAndSetFile(droppedFile);
    };

    const handleFileSelect = (e) => {
        const selectedFile = e.target.files[0];
        validateAndSetFile(selectedFile);
    };

    const validateAndSetFile = (selectedFile) => {
        if (selectedFile && selectedFile.type === 'audio/wav') {
            setFile(selectedFile);
            setTranscript(""); // Clear old transcript
        } else {
            alert('Currently, only .wav audio files are supported for native processing without FFmpeg.');
        }
    };

    const cancelFile = () => {
        setFile(null);
        setTranscript("");
    };

    const handleUpload = async () => {
        if (!file) return;
        setUploading(true);
        setTranscript("");
        
        try {
            const formData = new FormData();
            formData.append('file', file);
            
            const response = await fetch('/api/v1/audio/upload', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: formData
            });
            
            if (!response.ok) {
                const errResult = await response.json();
                throw new Error(errResult.detail || 'Upload failed');
            }
            
            const result = await response.json();
            setTranscript(result.text);
            
        } catch (error) {
            console.error("Upload error:", error);
            alert("Transcription failed: " + error.message);
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="h-full flex flex-col items-center justify-center max-w-4xl mx-auto py-12 px-4">
            
            <div className="text-center space-y-4 mb-12">
                <h1 className="text-4xl font-bold text-white">Upload Audio</h1>
                <p className="text-gray-400">Import an existing .wav audio file to instantly transcribe it into text.</p>
            </div>

            <div 
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => !file && fileInputRef.current?.click()}
                className={`w-full max-w-2xl p-12 rounded-3xl border-2 border-dashed flex flex-col items-center justify-center transition-all duration-300 ${
                    file 
                        ? 'border-cyan-500 bg-cyan-500/5' 
                        : isDragging 
                            ? 'border-vb-primary bg-vb-primary/10 scale-[1.02]' 
                            : 'border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/10 cursor-pointer'
                }`}
            >
                <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="audio/wav" 
                    onChange={handleFileSelect} 
                />

                {!file ? (
                    <>
                        <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-6">
                            <UploadCloud size={32} className="text-cyan-400" />
                        </div>
                        <h3 className="text-xl font-semibold text-white mb-2">Drag & Drop your audio file</h3>
                        <p className="text-gray-500 text-sm mb-6">or click to browse from your computer</p>
                        <span className="px-3 py-1 bg-white/5 rounded-full text-xs text-gray-400 border border-white/5">
                            Supports .WAV up to 10MB
                        </span>
                    </>
                ) : (
                    <div className="w-full">
                        <div className="flex items-center gap-4 bg-white/5 p-4 rounded-xl border border-white/10">
                            <div className="w-12 h-12 rounded-lg bg-cyan-500/20 text-cyan-400 flex items-center justify-center">
                                <FileAudio size={24} />
                            </div>
                            <div className="flex-1 min-w-0">
                                <h4 className="text-white font-medium truncate">{file.name}</h4>
                                <p className="text-xs text-gray-400">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                            </div>
                            <button 
                                onClick={(e) => { e.stopPropagation(); cancelFile(); }}
                                className="p-2 text-gray-400 hover:text-red-400 transition-colors"
                            >
                                ×
                            </button>
                        </div>
                        
                        <div className="mt-8 flex justify-center">
                            <Button 
                                onClick={(e) => { e.stopPropagation(); handleUpload(); }}
                                disabled={uploading}
                                className="w-full md:w-auto px-12 py-4 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-white rounded-xl shadow-lg font-semibold flex items-center justify-center gap-2"
                            >
                                {uploading ? (
                                    <>
                                        <Loader2 size={18} className="animate-spin" />
                                        Processing AI...
                                    </>
                                ) : (
                                    <>
                                        Start Transcribing
                                        <ArrowRight size={18} />
                                    </>
                                )}
                            </Button>
                        </div>
                    </div>
                )}
            </div>

            {/* Transcription Result Box */}
            {transcript && (
                <div className="w-full max-w-2xl mt-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="flex items-center gap-2 mb-3 px-1">
                        <CheckCircle2 size={18} className="text-emerald-400" />
                        <h3 className="text-white font-medium">Transcription Complete</h3>
                    </div>
                    <div className="p-6 rounded-2xl border border-white/5 bg-white/5 text-gray-300 leading-relaxed shadow-lg">
                        {transcript}
                    </div>
                </div>
            )}
            
        </div>
    );
}
