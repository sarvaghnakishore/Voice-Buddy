"use client";
import React from 'react';
import Link from 'next/link';
import { Sparkles, Clock, FileText } from 'lucide-react';

export default function SummariesPage() {
    // Mock data
    const summaries = [
        {
            id: 1,
            title: "Product Strategy Meeting",
            date: "2 mins ago",
            keyPoints: 4,
            keywords: ["Product", "Strategy", "Q1"],
            preview: "User engagement increased by 35% this quarter..."
        },
        {
            id: 2,
            title: "Interview with Candidate",
            date: "Yesterday",
            keyPoints: 5,
            keywords: ["Interview", "Hiring", "Engineering"],
            preview: "Strong technical background with 5 years experience..."
        },
        {
            id: 3,
            title: "Lecture Notes: CS50",
            date: "Oct 24, 2023",
            keyPoints: 8,
            keywords: ["CS50", "Programming", "Algorithms"],
            preview: "Introduction to computer science and programming..."
        },
    ];

    return (
        <div className="max-w-6xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white">Summaries</h1>
                    <p className="text-gray-400 mt-1">AI-generated insights from your transcripts</p>
                </div>
            </div>

            <div className="grid gap-4">
                {summaries.map((item) => (
                    <Link
                        key={item.id}
                        href={`/summary/${item.id}`}
                        className="glass-card p-6 rounded-xl hover:bg-white/10 transition-all group cursor-pointer"
                    >
                        <div className="flex items-start justify-between">
                            <div className="flex items-start gap-4 flex-1">
                                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center text-purple-400 group-hover:from-purple-500 group-hover:to-pink-500 group-hover:text-white transition-all">
                                    <Sparkles size={24} />
                                </div>
                                <div className="flex-1">
                                    <h3 className="font-medium text-white group-hover:text-purple-300 transition-colors mb-2">{item.title}</h3>
                                    <p className="text-sm text-gray-400 mb-3 line-clamp-2">{item.preview}</p>

                                    <div className="flex flex-wrap gap-2 mb-3">
                                        {item.keywords.map((keyword, idx) => (
                                            <span
                                                key={idx}
                                                className="px-2 py-1 rounded-md bg-purple-500/10 text-purple-300 text-xs border border-purple-500/20"
                                            >
                                                {keyword}
                                            </span>
                                        ))}
                                    </div>

                                    <div className="flex items-center gap-4 text-xs text-gray-500">
                                        <span className="flex items-center gap-1">
                                            <Clock size={12} /> {item.date}
                                        </span>
                                        <span>•</span>
                                        <span className="flex items-center gap-1">
                                            <FileText size={12} /> {item.keyPoints} key points
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    );
}
