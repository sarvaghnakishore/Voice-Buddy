"use client";
import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Copy, Download, Sparkles, Brain, Zap, FileText } from 'lucide-react';
import Button from '@/components/ui/Button';

export default function SummaryPage() {
    const params = useParams();
    const router = useRouter();
    const [showFlashcards, setShowFlashcards] = useState(false);

    // Mock data
    const summary = {
        id: params.id,
        title: "Product Strategy Meeting",
        date: "Feb 14, 2026",
        transcriptId: 1,
        keyPoints: [
            "User engagement increased by 35% this quarter",
            "Q1 roadmap focuses on mobile optimization",
            "New feature rollout scheduled for March",
            "Customer feedback indicates need for better onboarding"
        ],
        insights: [
            { icon: Brain, text: "Team alignment on product vision is strong", type: "positive" },
            { icon: Zap, text: "Action items: Schedule follow-up meeting for March 1st", type: "action" },
            { icon: Sparkles, text: "Opportunity: Expand into enterprise market", type: "opportunity" }
        ],
        keywords: ["Product Strategy", "Q1 Roadmap", "User Engagement", "Mobile", "Enterprise"],
        flashcards: [
            { question: "What was the user engagement increase this quarter?", answer: "35%" },
            { question: "When is the new feature rollout scheduled?", answer: "March 2026" },
            { question: "What market opportunity was identified?", answer: "Enterprise market expansion" }
        ]
    };

    const handleCopy = () => {
        const text = `Summary: ${summary.title}\n\nKey Points:\n${summary.keyPoints.map((p, i) => `${i + 1}. ${p}`).join('\n')}`;
        navigator.clipboard.writeText(text);
        alert('Summary copied to clipboard!');
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => router.push('/summaries')}
                        className="p-2 hover:bg-white/5 rounded-lg transition-colors"
                    >
                        <ArrowLeft size={20} className="text-gray-400" />
                    </button>
                    <div>
                        <h1 className="text-2xl font-bold text-white">{summary.title}</h1>
                        <p className="text-sm text-gray-400">{summary.date}</p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <Button
                        variant="ghost"
                        className="gap-2"
                        onClick={handleCopy}
                    >
                        <Copy size={18} />
                        Copy
                    </Button>
                    <Button
                        variant="ghost"
                        className="gap-2"
                        onClick={() => alert('Downloading...')}
                    >
                        <Download size={18} />
                        Download
                    </Button>
                    <Button
                        variant="outline"
                        className="gap-2"
                        onClick={() => router.push(`/transcript/${summary.transcriptId}`)}
                    >
                        <FileText size={18} />
                        View Transcript
                    </Button>
                </div>
            </div>

            {/* AI Summary Badge */}
            <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20 w-fit">
                <Sparkles size={16} className="text-purple-400" />
                <span className="text-sm text-purple-300 font-medium">AI-Generated Summary</span>
            </div>

            {/* Key Points */}
            <div className="glass-card p-8 rounded-2xl space-y-4">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-purple-500/20 flex items-center justify-center">
                        <FileText size={18} className="text-purple-400" />
                    </div>
                    Key Points
                </h2>
                <ul className="space-y-3">
                    {summary.keyPoints.map((point, index) => (
                        <li key={index} className="flex gap-3 text-gray-200">
                            <span className="text-purple-400 font-bold mt-1">•</span>
                            <span className="leading-relaxed">{point}</span>
                        </li>
                    ))}
                </ul>
            </div>

            {/* Insights */}
            <div className="glass-card p-8 rounded-2xl space-y-4">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center">
                        <Brain size={18} className="text-blue-400" />
                    </div>
                    AI Insights
                </h2>
                <div className="space-y-3">
                    {summary.insights.map((insight, index) => (
                        <div
                            key={index}
                            className={`p-4 rounded-xl border ${insight.type === 'positive' ? 'bg-green-500/5 border-green-500/20' :
                                    insight.type === 'action' ? 'bg-yellow-500/5 border-yellow-500/20' :
                                        'bg-blue-500/5 border-blue-500/20'
                                }`}
                        >
                            <div className="flex items-start gap-3">
                                <insight.icon size={20} className={
                                    insight.type === 'positive' ? 'text-green-400' :
                                        insight.type === 'action' ? 'text-yellow-400' :
                                            'text-blue-400'
                                } />
                                <p className="text-gray-200 leading-relaxed">{insight.text}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Keywords */}
            <div className="glass-card p-8 rounded-2xl space-y-4">
                <h2 className="text-xl font-bold text-white">Keywords</h2>
                <div className="flex flex-wrap gap-2">
                    {summary.keywords.map((keyword, index) => (
                        <span
                            key={index}
                            className="px-4 py-2 rounded-full bg-purple-500/20 text-purple-300 text-sm font-medium border border-purple-500/30 hover:bg-purple-500/30 transition-colors cursor-pointer"
                        >
                            {keyword}
                        </span>
                    ))}
                </div>
            </div>

            {/* Flashcards */}
            <div className="glass-card p-8 rounded-2xl space-y-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-pink-500/20 flex items-center justify-center">
                            <Zap size={18} className="text-pink-400" />
                        </div>
                        Flashcards
                    </h2>
                    <Button
                        variant="outline"
                        onClick={() => setShowFlashcards(!showFlashcards)}
                    >
                        {showFlashcards ? 'Hide' : 'Show'} Cards
                    </Button>
                </div>

                {showFlashcards && (
                    <div className="grid md:grid-cols-2 gap-4 mt-4">
                        {summary.flashcards.map((card, index) => (
                            <div
                                key={index}
                                className="p-6 rounded-xl bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-500/20 hover:border-purple-500/40 transition-all cursor-pointer group"
                            >
                                <p className="text-sm text-purple-300 font-medium mb-3">Q{index + 1}</p>
                                <p className="text-white font-medium mb-4">{card.question}</p>
                                <div className="pt-4 border-t border-white/10">
                                    <p className="text-sm text-gray-400 mb-1">Answer:</p>
                                    <p className="text-purple-300 font-medium">{card.answer}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
