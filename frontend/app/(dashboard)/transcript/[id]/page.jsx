"use client";
import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
    Play, Pause, Copy, Edit3, Check, ArrowLeft,
    Download, ChevronDown, CheckCircle, Loader2
} from 'lucide-react';
import Button from '@/components/ui/Button';

export default function TranscriptPage() {
    const params = useParams();
    const router = useRouter();
    const [isPlaying, setIsPlaying] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [downloadOpen, setDownloadOpen] = useState(false);
    const [copied, setCopied] = useState(false);

    // Mock data — in production, fetch based on params.id
    const transcript = {
        id: params.id,
        title: "Product Strategy Meeting",
        date: "Feb 14, 2026",
        duration: "45:20",
        confidence: 98,
        words: 6240,
        speakers: [
            { id: 1, name: "Speaker 1", color: "bg-violet-500" },
            { id: 2, name: "Speaker 2", color: "bg-blue-500" }
        ],
        segments: [
            { speaker: 1, time: "00:00", text: "Welcome everyone to today's product strategy meeting. Let's discuss our Q1 roadmap.", confidence: 99 },
            { speaker: 2, time: "00:15", text: "Thanks for having me. I'd like to start by reviewing our current metrics.", confidence: 97 },
            { speaker: 1, time: "00:30", text: "Great idea. Our user engagement has increased by 35% this quarter.", confidence: 98 },
            { speaker: 2, time: "00:45", text: "That's impressive growth. What were the key drivers behind these numbers?", confidence: 96 },
            { speaker: 1, time: "01:00", text: "Multiple factors contributed — new onboarding flow, improved performance, and our partnership campaign.", confidence: 99 },
        ]
    };

    // ── Download handlers ──
    const buildText = () =>
        `Title: ${transcript.title}\nDate: ${transcript.date}\nDuration: ${transcript.duration}\nConfidence: ${transcript.confidence}%\nWords: ${transcript.words}\n\n` +
        transcript.segments.map(s => `[${s.time}] ${transcript.speakers[s.speaker - 1].name}: ${s.text}`).join('\n');

    const buildJson = () => JSON.stringify({
        title: transcript.title,
        date: transcript.date,
        duration: transcript.duration,
        confidence: transcript.confidence,
        words: transcript.words,
        speakers: transcript.speakers.map(s => ({ id: s.id, name: s.name })),
        segments: transcript.segments,
    }, null, 2);

    const buildSrt = () =>
        transcript.segments.map((s, i) => {
            const [m, sec] = s.time.split(':').map(Number);
            const start = `00:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')},000`;
            const endSec = sec + 14;
            const endM = m + Math.floor(endSec / 60);
            const end = `00:${String(endM).padStart(2, '0')}:${String(endSec % 60).padStart(2, '0')},000`;
            return `${i + 1}\n${start} --> ${end}\n${transcript.speakers[s.speaker - 1].name}: ${s.text}`;
        }).join('\n\n');

    const triggerDownload = (content, filename, mime) => {
        const blob = new Blob([content], { type: mime });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = filename; a.click();
        URL.revokeObjectURL(url);
        setDownloadOpen(false);
    };

    const formats = [
        {
            fmt: 'txt', label: 'Plain Text (.txt)', sub: 'Speaker-labeled conversation',
            action: () => triggerDownload(buildText(), `${transcript.title.replace(/\s+/g, '_')}.txt`, 'text/plain'),
        },
        {
            fmt: 'json', label: 'Structured JSON (.json)', sub: 'Full metadata + segments',
            action: () => triggerDownload(buildJson(), `${transcript.title.replace(/\s+/g, '_')}.json`, 'application/json'),
        },
        {
            fmt: 'srt', label: 'Subtitles (.srt)', sub: 'SubRip subtitle format',
            action: () => triggerDownload(buildSrt(), `${transcript.title.replace(/\s+/g, '_')}.srt`, 'text/plain'),
        },
    ];

    const handleCopy = async () => {
        await navigator.clipboard.writeText(buildText());
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const speakerColors = ['bg-violet-500', 'bg-blue-500', 'bg-emerald-500', 'bg-rose-500'];

    return (
        <div className="max-w-5xl mx-auto space-y-6">
            {/* ── Header ── */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => router.push('/transcripts')}
                        className="p-2 hover:bg-white/8 rounded-xl transition-colors text-gray-400 hover:text-white"
                    >
                        <ArrowLeft size={20} />
                    </button>
                    <div>
                        <h1 className="text-xl font-bold text-white leading-tight">{transcript.title}</h1>
                        <p className="text-sm text-gray-500 mt-0.5">{transcript.date} · {transcript.duration} · {transcript.words.toLocaleString()} words</p>
                    </div>
                </div>

                <div className="flex items-center gap-2 ml-11 sm:ml-0">
                    {/* Copy Button */}
                    <button
                        onClick={handleCopy}
                        className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-300 ${copied ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'hover:bg-white/8 text-gray-400 hover:text-white border border-white/5'
                            }`}
                    >
                        {copied ? <><CheckCircle size={15} /> Copied!</> : <><Copy size={15} /> Copy</>}
                    </button>

                    {/* Edit Button */}
                    <button
                        onClick={() => setIsEditing(!isEditing)}
                        className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium transition-all border ${isEditing ? 'bg-vb-primary/20 border-vb-primary/40 text-vb-secondary' : 'border-white/10 text-gray-400 hover:text-white hover:bg-white/5'
                            }`}
                    >
                        {isEditing ? <><Check size={15} /> Done</> : <><Edit3 size={15} /> Edit</>}
                    </button>

                    {/* Download Dropdown */}
                    <div className="relative">
                        <button
                            onClick={() => setDownloadOpen(!downloadOpen)}
                            className="flex items-center gap-1.5 px-4 py-2 bg-vb-primary rounded-xl text-sm font-semibold text-white shadow-lg shadow-vb-primary/30 hover:shadow-vb-primary/50 hover:scale-105 transition-all duration-200"
                        >
                            <Download size={15} />
                            Export
                            <ChevronDown size={13} className={`transition-transform duration-200 ${downloadOpen ? 'rotate-180' : ''}`} />
                        </button>

                        {downloadOpen && (
                            <>
                                <div className="fixed inset-0 z-10" onClick={() => setDownloadOpen(false)} />
                                <div className="absolute right-0 top-12 z-20 w-60 glass-card rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
                                    <div className="px-4 py-3 border-b border-white/5">
                                        <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">Export Format</p>
                                    </div>
                                    {formats.map(({ fmt, label, sub, action }) => (
                                        <button
                                            key={fmt}
                                            onClick={action}
                                            className="w-full px-4 py-3 text-left hover:bg-vb-primary/15 transition-colors group"
                                        >
                                            <p className="text-sm text-white font-medium group-hover:text-vb-secondary transition-colors">{label}</p>
                                            <p className="text-xs text-gray-500 mt-0.5">{sub}</p>
                                        </button>
                                    ))}
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>

            {/* ── Audio Player ── */}
            <div className="glass-card p-5 rounded-2xl">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => setIsPlaying(!isPlaying)}
                        className="w-11 h-11 rounded-full bg-gradient-to-br from-vb-primary to-vb-secondary flex items-center justify-center hover:scale-110 transition-transform shadow-lg shadow-vb-primary/30 flex-shrink-0"
                    >
                        {isPlaying ? <Pause size={18} className="text-white" /> : <Play size={18} className="text-white ml-0.5" />}
                    </button>

                    <div className="flex-1">
                        <div
                            className="h-2 bg-white/8 rounded-full overflow-hidden cursor-pointer group"
                            onClick={(e) => {
                                const rect = e.currentTarget.getBoundingClientRect();
                                const pct = (e.clientX - rect.left) / rect.width;
                                setCurrentTime(Math.floor(pct * 2720));
                            }}
                        >
                            <div
                                className="h-full bg-gradient-to-r from-vb-primary to-vb-secondary rounded-full transition-all group-hover:opacity-90"
                                style={{ width: `${(currentTime / 2720) * 100}%` }}
                            />
                        </div>
                        <div className="flex justify-between mt-2 text-xs text-gray-500">
                            <span>{String(Math.floor(currentTime / 60)).padStart(2, '0')}:{String(currentTime % 60).padStart(2, '0')}</span>
                            <span>{transcript.duration}</span>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                        <div className="px-3 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/25">
                            <span className="text-xs text-emerald-400 font-semibold">{transcript.confidence}% confidence</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* ── Speakers Legend ── */}
            <div className="flex items-center gap-4 px-1">
                <p className="text-xs text-gray-500 uppercase tracking-wider font-medium">Speakers:</p>
                {transcript.speakers.map((speaker, i) => (
                    <div key={speaker.id} className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${speakerColors[i]}`} />
                        <span className="text-sm text-gray-400">{speaker.name}</span>
                    </div>
                ))}
            </div>

            {/* ── Transcript Segments ── */}
            <div className="glass-card rounded-2xl overflow-hidden">
                <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between">
                    <p className="text-sm font-semibold text-white">Transcript</p>
                    <span className="text-xs text-gray-500">{transcript.segments.length} segments</span>
                </div>

                <div className="divide-y divide-white/5">
                    {transcript.segments.map((segment, index) => (
                        <div
                            key={index}
                            className="flex gap-4 p-5 group hover:bg-white/3 transition-colors"
                        >
                            {/* Speaker bubble + timestamp */}
                            <div className="flex flex-col items-center gap-2 min-w-[64px]">
                                <div className={`w-9 h-9 rounded-full ${speakerColors[segment.speaker - 1]} flex items-center justify-center text-white text-xs font-bold shadow-lg`}>
                                    S{segment.speaker}
                                </div>
                                <span className="text-xs text-gray-600 font-mono">{segment.time}</span>
                            </div>

                            {/* Text */}
                            <div className="flex-1 pt-1">
                                {isEditing ? (
                                    <textarea
                                        className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white text-sm resize-none focus:border-vb-primary/50 focus:ring-1 focus:ring-vb-primary/20 focus:outline-none transition-all"
                                        rows={2}
                                        defaultValue={segment.text}
                                    />
                                ) : (
                                    <p className="text-gray-200 leading-relaxed text-sm">{segment.text}</p>
                                )}
                                {/* Confidence micro-bar */}
                                <div className="flex items-center gap-2 mt-2">
                                    <div className="h-1 w-12 bg-white/5 rounded-full overflow-hidden">
                                        <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${segment.confidence}%` }} />
                                    </div>
                                    <span className="text-xs text-gray-600">{segment.confidence}%</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
