"use client";
import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import {
    FileText, Clock, Search, SlidersHorizontal, Download,
    CheckCircle2, Loader2, TrendingUp, ArrowRight
} from 'lucide-react';

const allTranscripts = [
    { id: 1, title: "Product Strategy Meeting", date: "2 mins ago", duration: "45:20", status: "Completed", confidence: 98, words: 6240 },
    { id: 2, title: "Interview with Candidate", date: "Yesterday", duration: "22:15", status: "Processing", confidence: 0, words: 0 },
    { id: 3, title: "Lecture Notes: CS50", date: "Oct 24, 2023", duration: "1:15:00", status: "Completed", confidence: 95, words: 11500 },
    { id: 4, title: "Weekly Team Standup", date: "Oct 23, 2023", duration: "15:40", status: "Completed", confidence: 97, words: 2100 },
    { id: 5, title: "Client Discovery Call", date: "Oct 22, 2023", duration: "58:00", status: "Completed", confidence: 93, words: 8400 },
    { id: 6, title: "Design Review Session", date: "Oct 21, 2023", duration: "32:10", status: "Processing", confidence: 0, words: 0 },
];

function downloadTranscript(item, format, e) {
    e.preventDefault();
    e.stopPropagation();
    if (item.status !== 'Completed') return;

    const mockText = `[00:00] Speaker 1: Welcome to ${item.title}.\n[00:15] Speaker 2: Thanks for having me.\n[00:30] Speaker 1: Let's get started.`;
    let content, filename, mime;

    if (format === 'txt') {
        content = `Title: ${item.title}\nDate: ${item.date}\nDuration: ${item.duration}\nConfidence: ${item.confidence}%\n\n${mockText}`;
        filename = `${item.title.replace(/\s+/g, '_')}.txt`;
        mime = 'text/plain';
    } else if (format === 'json') {
        content = JSON.stringify({
            title: item.title, date: item.date, duration: item.duration,
            confidence: item.confidence, words: item.words,
            segments: [
                { speaker: 1, time: "00:00", text: `Welcome to ${item.title}.`, confidence: 99 },
                { speaker: 2, time: "00:15", text: "Thanks for having me.", confidence: 97 },
            ]
        }, null, 2);
        filename = `${item.title.replace(/\s+/g, '_')}.json`;
        mime = 'application/json';
    } else if (format === 'srt') {
        content = `1\n00:00:00,000 --> 00:00:15,000\nSpeaker 1: Welcome to ${item.title}.\n\n2\n00:00:15,000 --> 00:00:30,000\nSpeaker 2: Thanks for having me.`;
        filename = `${item.title.replace(/\s+/g, '_')}.srt`;
        mime = 'text/plain';
    }

    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
}

function DownloadDropdown({ item }) {
    const [open, setOpen] = useState(false);
    if (item.status !== 'Completed') return null;
    return (
        <div className="relative" onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}>
            <button
                onClick={() => setOpen(!open)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-gray-400 hover:text-white hover:bg-white/10 transition-all"
                title="Download transcript"
            >
                <Download size={13} />
                <span className="hidden sm:inline">Download</span>
            </button>
            {open && (
                <>
                    <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
                    <div className="absolute right-0 top-9 z-20 w-36 glass-card rounded-xl overflow-hidden border border-white/10 shadow-2xl">
                        {['txt', 'json', 'srt'].map((fmt) => (
                            <button
                                key={fmt}
                                onClick={(e) => { downloadTranscript(item, fmt, e); setOpen(false); }}
                                className="w-full px-4 py-2.5 text-left text-sm text-gray-300 hover:bg-vb-primary/20 hover:text-white transition-colors font-mono tracking-wide"
                            >
                                .{fmt.toUpperCase()}
                            </button>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}

const FILTERS = ['All', 'Completed', 'Processing'];

export default function TranscriptsPage() {
    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState('All');

    const filtered = useMemo(() => {
        return allTranscripts.filter((t) => {
            const matchSearch = t.title.toLowerCase().includes(search.toLowerCase());
            const matchFilter = filter === 'All' || t.status === filter;
            return matchSearch && matchFilter;
        });
    }, [search, filter]);

    const completedCount = allTranscripts.filter(t => t.status === 'Completed').length;

    return (
        <div className="max-w-6xl mx-auto space-y-7">

            {/* ── Header ── */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-white">Transcripts</h1>
                    <p className="text-gray-400 text-sm mt-1">
                        {completedCount} completed · {allTranscripts.length - completedCount} processing
                    </p>
                </div>
                <Link href="/record">
                    <button className="flex items-center gap-2 px-4 py-2 bg-vb-primary/20 border border-vb-primary/30 text-vb-secondary rounded-xl text-sm font-medium hover:bg-vb-primary/30 transition-all">
                        New Recording <ArrowRight size={14} />
                    </button>
                </Link>
            </div>

            {/* ── Search + Filter Bar ── */}
            <div className="flex flex-col sm:flex-row gap-3">
                {/* Search */}
                <div className="relative flex-1 group">
                    <Search
                        size={16}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-vb-primary transition-colors"
                    />
                    <input
                        type="text"
                        placeholder="Search transcripts..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-vb-primary/50 focus:ring-1 focus:ring-vb-primary/30 transition-all"
                    />
                </div>
                {/* Filter Pills */}
                <div className="flex items-center gap-1.5 bg-white/5 border border-white/10 rounded-xl p-1">
                    <SlidersHorizontal size={14} className="text-gray-500 ml-1.5" />
                    {FILTERS.map((f) => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 ${filter === f
                                    ? 'bg-vb-primary text-white shadow-sm shadow-vb-primary/30'
                                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                                }`}
                        >
                            {f}
                        </button>
                    ))}
                </div>
            </div>

            {/* ── Transcript List ── */}
            {filtered.length === 0 ? (
                <div className="glass-card rounded-2xl p-12 flex flex-col items-center justify-center text-center">
                    <FileText size={40} className="text-gray-600 mb-3" />
                    <p className="text-gray-400 font-medium">No transcripts found</p>
                    <p className="text-gray-600 text-sm mt-1">Try adjusting your search or filter</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {filtered.map((item) => (
                        <Link key={item.id} href={`/transcript/${item.id}`} className="block group">
                            <div className="glass-card rounded-xl hover:bg-white/5 transition-all duration-200 overflow-hidden">
                                <div className="flex items-center gap-4 p-4 md:p-5">
                                    {/* Icon */}
                                    <div className="w-12 h-12 rounded-xl bg-vb-primary/15 flex items-center justify-center text-vb-primary group-hover:bg-vb-primary group-hover:text-white transition-all flex-shrink-0">
                                        <FileText size={22} />
                                    </div>

                                    {/* Main Info */}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-start justify-between gap-2">
                                            <h3 className="font-semibold text-white group-hover:text-vb-secondary transition-colors truncate">
                                                {item.title}
                                            </h3>
                                        </div>
                                        <div className="flex items-center gap-3 text-xs text-gray-500 mt-1 flex-wrap">
                                            <span className="flex items-center gap-1"><Clock size={11} /> {item.date}</span>
                                            <span>·</span>
                                            <span>{item.duration}</span>
                                            {item.words > 0 && (
                                                <>
                                                    <span>·</span>
                                                    <span>{item.words.toLocaleString()} words</span>
                                                </>
                                            )}
                                        </div>
                                        {/* Confidence bar */}
                                        {item.status === 'Completed' && (
                                            <div className="flex items-center gap-2 mt-2">
                                                <div className="h-1 w-24 bg-white/5 rounded-full overflow-hidden">
                                                    <div
                                                        className="h-full bg-gradient-to-r from-emerald-500 to-green-400 rounded-full"
                                                        style={{ width: `${item.confidence}%` }}
                                                    />
                                                </div>
                                                <span className="text-xs text-emerald-400 flex items-center gap-1">
                                                    <TrendingUp size={10} />
                                                    {item.confidence}%
                                                </span>
                                            </div>
                                        )}
                                    </div>

                                    {/* Status + Actions */}
                                    <div className="flex items-center gap-2 flex-shrink-0">
                                        {item.status === 'Completed' ? (
                                            <span className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/15 text-emerald-400 border border-emerald-500/20">
                                                <CheckCircle2 size={11} />
                                                Done
                                            </span>
                                        ) : (
                                            <span className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-yellow-500/15 text-yellow-400 border border-yellow-500/20">
                                                <Loader2 size={11} className="animate-spin" />
                                                Processing
                                            </span>
                                        )}
                                        <DownloadDropdown item={item} />
                                    </div>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}
