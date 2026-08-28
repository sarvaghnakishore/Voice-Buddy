"use client";
import React, { useState, useEffect } from 'react';
import { User, Shield, Eye, Trash2, Bell, Globe, Palette, LogOut, Moon, Sun } from 'lucide-react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { authService } from '@/services/api';

export default function SettingsPage() {
    const [activeTab, setActiveTab] = useState('profile');
    const [userName, setUserName] = useState('');
    const [userEmail, setUserEmail] = useState('');

    useEffect(() => {
        const fetchUserProfile = async () => {
            try {
                const profile = await authService.getUserProfile();
                setUserName(profile.full_name);
                setUserEmail(profile.email);
            } catch (error) {
                // If 401 occurs, the global interceptor will redirect us anyway
                console.error('Failed to fetch user profile:', error);
            }
        };
        fetchUserProfile();
    }, []);
    const [darkMode, setDarkMode] = useState(true);
    const [notifications, setNotifications] = useState(true);
    const [autoSave, setAutoSave] = useState(true);

    const tabs = [
        { id: 'profile', label: 'Profile', icon: User },
        { id: 'privacy', label: 'Privacy', icon: Shield },
        { id: 'accessibility', label: 'Accessibility', icon: Eye },
        { id: 'account', label: 'Account', icon: LogOut }
    ];

    return (
        <div className="max-w-5xl mx-auto space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-white">Settings</h1>
                <p className="text-gray-400 mt-1">Manage your account and preferences</p>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 border-b border-white/10 overflow-x-auto">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        suppressHydrationWarning
                        className={`flex items-center gap-2 px-6 py-3 font-medium transition-all border-b-2 whitespace-nowrap ${activeTab === tab.id
                            ? 'text-purple-400 border-purple-400'
                            : 'text-gray-400 border-transparent hover:text-gray-300'
                            }`}
                    >
                        <tab.icon size={18} />
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Profile Tab */}
            {activeTab === 'profile' && (
                <div className="space-y-6">
                    <div className="glass-card p-8 rounded-2xl space-y-6">
                        <h2 className="text-xl font-bold text-white">Profile Information</h2>

                        <div className="flex items-center gap-6">
                            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center text-white text-3xl font-bold">
                                {userName.split(' ').map(n => n[0]).join('').toUpperCase() || 'U'}
                            </div>
                            <div>
                                <Button variant="outline" className="mb-2">Upload Photo</Button>
                                <p className="text-xs text-gray-500">JPG, PNG or GIF. Max 2MB.</p>
                            </div>
                        </div>

                        <div className="grid md:grid-cols-2 gap-4">
                            <Input label="Full Name" placeholder="Your name" value={userName} onChange={(e) => setUserName(e.target.value)} />
                            <Input label="Email" type="email" placeholder="your@email.com" value={userEmail} onChange={(e) => setUserEmail(e.target.value)} />
                        </div>

                        <div className="flex justify-end gap-3">
                            <Button variant="ghost">Cancel</Button>
                            <Button>Save Changes</Button>
                        </div>
                    </div>
                </div>
            )}

            {/* Privacy Tab */}
            {activeTab === 'privacy' && (
                <div className="space-y-6">
                    <div className="glass-card p-8 rounded-2xl space-y-6">
                        <h2 className="text-xl font-bold text-white">Privacy Settings</h2>

                        <div className="space-y-4">
                            <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10">
                                <div>
                                    <h3 className="font-medium text-white">Data Retention</h3>
                                    <p className="text-sm text-gray-400 mt-1">Keep transcripts for 30 days</p>
                                </div>
                                <select
                                    suppressHydrationWarning
                                    className="bg-white/10 border border-white/10 rounded-lg px-4 py-2 text-white outline-none"
                                >
                                    <option className="bg-[#1a1a2e]">30 days</option>
                                    <option className="bg-[#1a1a2e]">90 days</option>
                                    <option className="bg-[#1a1a2e]">Forever</option>
                                </select>
                            </div>

                            <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10">
                                <div>
                                    <h3 className="font-medium text-white">Local Processing</h3>
                                    <p className="text-sm text-gray-400 mt-1">Process audio on your device</p>
                                </div>
                                <button
                                    onClick={() => setAutoSave(!autoSave)}
                                    suppressHydrationWarning
                                    className={`w-12 h-6 rounded-full transition-colors ${autoSave ? 'bg-purple-600' : 'bg-gray-600'}`}
                                >
                                    <div className={`w-5 h-5 rounded-full bg-white transition-transform ${autoSave ? 'translate-x-6' : 'translate-x-1'}`} />
                                </button>
                            </div>

                            <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10">
                                <div>
                                    <h3 className="font-medium text-white">Analytics</h3>
                                    <p className="text-sm text-gray-400 mt-1">Help improve Voice Buddy</p>
                                </div>
                                <button
                                    onClick={() => setNotifications(!notifications)}
                                    suppressHydrationWarning
                                    className={`w-12 h-6 rounded-full transition-colors ${notifications ? 'bg-purple-600' : 'bg-gray-600'}`}
                                >
                                    <div className={`w-5 h-5 rounded-full bg-white transition-transform ${notifications ? 'translate-x-6' : 'translate-x-1'}`} />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Accessibility Tab */}
            {activeTab === 'accessibility' && (
                <div className="space-y-6">
                    <div className="glass-card p-8 rounded-2xl space-y-6">
                        <h2 className="text-xl font-bold text-white">Accessibility Options</h2>

                        <div className="space-y-4">
                            <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10">
                                <div>
                                    <h3 className="font-medium text-white">Theme</h3>
                                    <p className="text-sm text-gray-400 mt-1">Choose your preferred theme</p>
                                </div>
                                <div className="flex gap-2">
                                    <button className={`p-2 rounded-lg ${darkMode ? 'bg-purple-600' : 'bg-white/10'}`}>
                                        <Moon size={20} className="text-white" />
                                    </button>
                                    <button className={`p-2 rounded-lg ${!darkMode ? 'bg-purple-600' : 'bg-white/10'}`}>
                                        <Sun size={20} className="text-white" />
                                    </button>
                                </div>
                            </div>

                            <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10">
                                <div>
                                    <h3 className="font-medium text-white">Font Size</h3>
                                    <p className="text-sm text-gray-400 mt-1">Adjust text size</p>
                                </div>
                                <select
                                    suppressHydrationWarning
                                    className="bg-white/10 border border-white/10 rounded-lg px-4 py-2 text-white outline-none"
                                >
                                    <option className="bg-[#1a1a2e]">Small</option>
                                    <option className="bg-[#1a1a2e]">Medium</option>
                                    <option className="bg-[#1a1a2e]">Large</option>
                                </select>
                            </div>

                            <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10">
                                <div>
                                    <h3 className="font-medium text-white">High Contrast</h3>
                                    <p className="text-sm text-gray-400 mt-1">Increase visual contrast</p>
                                </div>
                                <button suppressHydrationWarning className="w-12 h-6 rounded-full bg-gray-600">
                                    <div className="w-5 h-5 rounded-full bg-white translate-x-1" />
                                </button>
                            </div>

                            <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10">
                                <div>
                                    <h3 className="font-medium text-white">Screen Reader</h3>
                                    <p className="text-sm text-gray-400 mt-1">Optimize for screen readers</p>
                                </div>
                                <button suppressHydrationWarning className="w-12 h-6 rounded-full bg-gray-600">
                                    <div className="w-5 h-5 rounded-full bg-white translate-x-1" />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Account Tab */}
            {activeTab === 'account' && (
                <div className="space-y-6">
                    <div className="glass-card p-8 rounded-2xl space-y-6">
                        <h2 className="text-xl font-bold text-white">Account Management</h2>

                        <div className="space-y-4">
                            <div className="p-6 rounded-xl bg-yellow-500/10 border border-yellow-500/20">
                                <div className="flex items-start gap-3">
                                    <LogOut size={24} className="text-yellow-400 mt-1" />
                                    <div className="flex-1">
                                        <h3 className="font-medium text-white mb-2">Sign Out</h3>
                                        <p className="text-sm text-gray-400 mb-4">Sign out from all devices</p>
                                        <Button variant="outline" className="border-yellow-500/30 text-yellow-400 hover:bg-yellow-500/10">
                                            Sign Out
                                        </Button>
                                    </div>
                                </div>
                            </div>

                            <div className="p-6 rounded-xl bg-red-500/10 border border-red-500/20">
                                <div className="flex items-start gap-3">
                                    <Trash2 size={24} className="text-red-400 mt-1" />
                                    <div className="flex-1">
                                        <h3 className="font-medium text-white mb-2">Delete Account</h3>
                                        <p className="text-sm text-gray-400 mb-4">Permanently delete your account and all data. This action cannot be undone.</p>
                                        <Button variant="outline" className="border-red-500/30 text-red-400 hover:bg-red-500/10">
                                            Delete Account
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
