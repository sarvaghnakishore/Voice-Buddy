"use client";
import React from 'react';
import Link from 'next/link';
import { Mic, Upload, Clock, FileText, MoreHorizontal, ArrowRight, PlayCircle } from 'lucide-react';
import Button from '@/components/ui/Button';

// Mock Data
const recentTranscripts = [
  { id: 1, title: "Product Strategy Meeting", date: "2 mins ago", duration: "45:20", status: "Completed", confidence: 98 },
  { id: 2, title: "Interview with Candidate", date: "Yesterday", duration: "22:15", status: "Processing", confidence: 0 },
  { id: 3, title: "Lecture Notes: CS50", date: "Oct 24, 2023", duration: "1:15:00", status: "Completed", confidence: 95 },
];

export default function DashboardPage() {
  return (
    <div className="space-y-8 max-w-6xl mx-auto">

      {/* 1. Header & Stats */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
            Good Evening, Sarva
          </h1>
          <p className="text-gray-400 mt-1">Ready to capture some ideas?</p>
        </div>
        <div className="flex gap-4">
          <div className="glass-card px-6 py-3 flex flex-col items-center min-w-[120px]">
            <span className="text-xs text-gray-400 uppercase tracking-wider">Minutes Used</span>
            <span className="text-2xl font-bold text-white">450<span className="text-gray-500 text-sm">/1000</span></span>
          </div>
        </div>
      </div>

      {/* 2. Main Actions - Recording CTA */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Record Card */}
        <div className="glass-card p-8 rounded-3xl relative overflow-hidden group hover:border-vb-primary/30 transition-all duration-500">
          <div className="absolute top-0 right-0 w-64 h-64 bg-vb-primary/10 rounded-full blur-[60px] group-hover:bg-vb-primary/20 transition-all" />

          <div className="relative z-10 flex flex-col items-center text-center space-y-6">
            <div className="w-24 h-24 rounded-full bg-gradient-to-b from-vb-primary to-vb-secondary flex items-center justify-center shadow-lg shadow-vb-primary/30 group-hover:scale-110 transition-transform duration-300">
              <Mic size={40} className="text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">Start Recording</h2>
              <p className="text-gray-400">Capture high-quality audio instantly</p>
            </div>
            <Link href="/record">
              <Button className="rounded-full px-8 py-4 text-lg shadow-[0_0_20px_rgba(108,92,231,0.3)] hover:shadow-[0_0_30px_rgba(108,92,231,0.5)]">
                Start Session <ArrowRight size={20} />
              </Button>
            </Link>
          </div>
        </div>

        {/* Upload Card */}
        <div className="glass-card p-8 rounded-3xl relative overflow-hidden group hover:border-vb-accent/30 transition-all duration-500 flex flex-col justify-center">
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-vb-accent/10 rounded-full blur-[60px] group-hover:bg-vb-accent/20 transition-all" />

          <div className="relative z-10 flex flex-col items-center text-center space-y-6">
            <div className="w-20 h-20 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center group-hover:bg-white/10 transition-all">
              <Upload size={32} className="text-vb-accent" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Upload Audio</h2>
              <p className="text-gray-400">Import MP3, WAV, M4A files</p>
            </div>
            <Button variant="outline" className="rounded-full px-8 border-vb-accent/30 hover:bg-vb-accent/10 text-vb-accent">
              Select File
            </Button>
          </div>
        </div>
      </div>

      {/* 3. Recent Transcripts */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-semibold text-white">Recent Transcripts</h3>
          <Link href="/transcripts" className="text-sm text-vb-secondary hover:text-white transition-colors">
            View All
          </Link>
        </div>

        <div className="space-y-3">
          {recentTranscripts.map((item) => (
            <div key={item.id} className="glass-card p-4 rounded-xl flex items-center justify-between hover:bg-white/5 transition-all group cursor-pointer group">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-lg bg-vb-primary/20 flex items-center justify-center text-vb-secondary group-hover:bg-vb-primary group-hover:text-white transition-all">
                  <FileText size={20} />
                </div>
                <div>
                  <h4 className="font-medium text-white group-hover:text-vb-secondary transition-colors">{item.title}</h4>
                  <div className="flex items-center gap-3 text-xs text-gray-500 mt-1">
                    <span className="flex items-center gap-1"><Clock size={12} /> {item.date}</span>
                    <span>•</span>
                    <span>{item.duration}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-6">
                {item.status === 'Completed' ? (
                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-vb-success/20 text-vb-success border border-vb-success/20">
                    Completed
                  </span>
                ) : (
                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-yellow-500/20 text-yellow-500 border border-yellow-500/20">
                    Processing...
                  </span>
                )}
                <Button variant="ghost" className="p-2 hover:bg-white/10 rounded-full text-gray-400 hover:text-white">
                  <PlayCircle size={20} />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
