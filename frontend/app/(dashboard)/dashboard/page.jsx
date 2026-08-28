"use client";
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
    Mic, Upload, Clock, FileText, ArrowRight, TrendingUp,
    Download, Zap, Activity, BarChart3, CheckCircle2, Loader2
} from 'lucide-react';
import { authService } from '@/services/api';

function getGreeting() {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
}

export default function DashboardPage() {
    const router = useRouter();
    const [userName, setUserName] = useState('User');
    const [loading, setLoading] = useState(true);
    const [recentTranscripts, setRecentTranscripts] = useState([]);

    useEffect(() => {
        const fetchUserProfile = async () => {
            try {
                const token = localStorage.getItem('token');
                if (!token) { router.push('/login'); return; }
                const profile = await authService.getUserProfile();
                setUserName(profile.full_name || 'User');
                
                // Fetch dynamic backend transcripts from User PRD Alias
                const res = await fetch('/api/recordings', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (res.ok) {
                    const data = await res.json();
                    setRecentTranscripts(data);
                }
            } catch (error) {
                console.error('Failed to fetch dashboard data:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchUserProfile();
    }, [router]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="flex flex-col items-center gap-3">
                    <Loader2 className="w-10 h-10 text-vb-primary animate-spin" />
                    <p className="text-gray-400 text-sm">Loading your dashboard...</p>
                </div>
            </div>
        );
    }
    
    // Dynamic Stats
    const totalWords = recentTranscripts.reduce((acc, curr) => acc + (curr.words || 0), 0);
    const totalMin = recentTranscripts.reduce((acc, curr) => {
        const parts = curr.duration ? curr.duration.split(":") : [];
        if (parts.length === 2) return acc + parseInt(parts[0]);
        return acc;
    }, 0);

    const stats = [
        {
            label: "Total Transcripts",
            value: recentTranscripts.length.toString(),
            trend: "All time records",
            icon: FileText,
            color: "from-violet-500 to-purple-600",
            glow: "shadow-violet-500/20",
            bg: "bg-violet-500/10",
            text: "text-violet-400",
        },
        {
            label: "Minutes Recorded",
            value: totalMin.toString(),
            trend: "of 1,000 min plan",
            icon: Activity,
            color: "from-blue-500 to-cyan-500",
            glow: "shadow-blue-500/20",
            bg: "bg-blue-500/10",
            text: "text-blue-400",
            progress: (totalMin / 1000) * 100 || 1,
        },
        {
            label: "Avg. Confidence",
            value: recentTranscripts.length > 0 ? "98%" : "0%",
            trend: "Highly accurate",
            icon: TrendingUp,
            color: "from-emerald-500 to-green-500",
            glow: "shadow-emerald-500/20",
            bg: "bg-emerald-500/10",
            text: "text-emerald-400",
        },
        {
            label: "Words Transcribed",
            value: totalWords > 1000 ? (totalWords / 1000).toFixed(1) + "K" : totalWords.toString(),
            trend: "Lifetime words",
            icon: BarChart3,
            color: "from-pink-500 to-rose-500",
            glow: "shadow-pink-500/20",
            bg: "bg-pink-500/10",
            text: "text-pink-400",
        },
    ];

    return (
        <div className="space-y-8 max-w-6xl mx-auto">
            {/* ── Hero Header ── */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-vb-primary/20 text-vb-secondary border border-vb-primary/30">
                            <span className="w-1.5 h-1.5 rounded-full bg-vb-secondary animate-pulse" />
                            Pro Plan Active
                        </span>
                    </div>
                    <h1 className="text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white via-gray-100 to-gray-400">
                        {getGreeting()}, {userName.split(' ')[0]} 👋
                    </h1>
                    <p className="text-gray-400 mt-1 text-sm">Here's what's happening with your transcripts today.</p>
                </div>
            </div>

            {/* ── 4 Stat Cards ── */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {stats.map((stat) => (
                    <div key={stat.label} className={`glass-card p-5 rounded-2xl group hover:scale-[1.02] transition-all duration-300 hover:shadow-xl hover:${stat.glow}`}>
                        <div className="flex items-start justify-between mb-3">
                            <div className={`w-10 h-10 rounded-xl ${stat.bg} flex items-center justify-center`}>
                                <stat.icon size={20} className={stat.text} />
                            </div>
                            <TrendingUp size={14} className={`${stat.text} opacity-60`} />
                        </div>
                        <p className="text-2xl font-bold text-white mb-1">{stat.value}</p>
                        <p className="text-xs text-gray-500 font-medium">{stat.label}</p>
                        {stat.progress !== undefined ? (
                            <div className="mt-2 text-xs opacity-80 text-blue-400">{stat.trend}</div>
                        ) : (
                            <p className={`text-xs ${stat.text} mt-1 opacity-80`}>{stat.trend}</p>
                        )}
                    </div>
                ))}
            </div>

            {/* ── Action CTA Cards ── */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Record Card */}
                <Link href="/record" className="group block">
                    <div className="glass-card p-7 rounded-3xl relative overflow-hidden border border-vb-primary/20 hover:border-vb-primary/50 transition-all duration-500 hover:shadow-2xl hover:shadow-vb-primary/20">
                        <div className="absolute inset-0 bg-gradient-to-br from-vb-primary/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-3xl" />
                        <div className="absolute top-4 right-4 w-40 h-40 bg-vb-primary/15 rounded-full blur-[50px] group-hover:bg-vb-primary/30 transition-all duration-500" />
                        <div className="relative z-10 flex items-start justify-between mb-5">
                            <div className="relative">
                                <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-vb-primary to-vb-secondary blur-md opacity-60 group-hover:opacity-100 transition-opacity scale-110" />
                                <div className="relative w-14 h-14 rounded-2xl bg-gradient-to-br from-vb-primary to-vb-secondary flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                                    <Mic size={26} className="text-white" />
                                </div>
                            </div>
                            <ArrowRight className="text-gray-500 group-hover:text-vb-secondary transition-all duration-300" size={20} />
                        </div>
                        <div className="relative z-10">
                            <h3 className="text-xl font-bold text-white mb-2 group-hover:text-vb-secondary transition-colors">Start Recording</h3>
                            <p className="text-gray-400 text-sm leading-relaxed">Capture high-quality audio and get real-time AI transcription with speaker diarization.</p>
                        </div>
                    </div>
                </Link>

                {/* Upload Card */}
                <Link href="/upload" className="group block">
                    <div className="glass-card p-7 rounded-3xl relative overflow-hidden border border-white/5 hover:border-cyan-500/30 transition-all duration-500 hover:shadow-2xl hover:shadow-cyan-500/10">
                        <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-3xl" />
                        <div className="relative z-10 flex items-start justify-between mb-5">
                            <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center group-hover:bg-cyan-500/20 group-hover:border-cyan-500/30 transition-all duration-300">
                                <Upload size={26} className="text-gray-400 group-hover:text-cyan-400 transition-colors duration-300" />
                            </div>
                        </div>
                        <div className="relative z-10">
                            <h3 className="text-xl font-bold text-white mb-2 group-hover:text-cyan-300 transition-colors">Upload Audio</h3>
                            <p className="text-gray-400 text-sm leading-relaxed">Import existing WAV files for accurate AI transcription processing.</p>
                        </div>
                    </div>
                </Link>
            </div>

            {/* ── Recent Transcripts ── */}
            <div>
                <div className="flex items-center justify-between mb-5">
                    <div>
                        <h2 className="text-xl font-bold text-white">Recent Transcripts</h2>
                        <p className="text-gray-500 text-xs mt-0.5">Your latest transcription sessions</p>
                    </div>
                </div>

                <div className="space-y-3">
                    {recentTranscripts.length === 0 ? (
                        <div className="glass-card p-8 rounded-xl text-center">
                            <p className="text-gray-400">No transcripts found yet. Start recording to see them here!</p>
                        </div>
                    ) : recentTranscripts.map((item) => (
                        <div key={item.id} className="glass-card rounded-xl flex flex-col sm:flex-row group hover:bg-white/5 transition-all duration-200 overflow-hidden">
                            <div className="flex-1 p-4 flex flex-col border-b sm:border-b-0 sm:border-r border-white/5">
                                <h4 className="font-semibold text-white group-hover:text-vb-secondary transition-colors mb-2">{item.title}</h4>
                                <div className="text-gray-300 text-sm italic mb-4 line-clamp-3 leading-relaxed">
                                    "{item.text || '[Empty Transcript]'}"
                                </div>
                                <div className="flex items-center gap-3 text-xs text-gray-500 flex-wrap mt-auto">
                                    <span className="flex items-center gap-1"><Clock size={11} /> {item.date}</span>
                                    <span>·</span>
                                    <span>{item.duration} duration</span>
                                    <span>·</span>
                                    <span className="text-emerald-400">{item.confidence}% confidence</span>
                                </div>
                            </div>
                            <div className="p-4 flex items-center justify-center bg-black/20 sm:w-64">
                                {item.audioUrl ? (
                                    <div className="flex flex-col items-center gap-2 w-full">
                                        <span className="text-xs text-gray-400 uppercase tracking-widest">Playback Audio</span>
                                        <audio controls src={item.audioUrl} className="h-10 w-full max-w-[200px] outline-none" />
                                    </div>
                                ) : (
                                    <span className="text-xs text-gray-500 italic">No audio blob saved</span>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
