"use client";
import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Mail, Lock, ArrowRight, Chrome } from 'lucide-react';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { authService } from '@/services/api';
import NetworkBackground from '@/components/ui/NetworkBackground';

export default function LoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [rememberMe, setRememberMe] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            await authService.login(email, password);
            // Set login flag
            localStorage.setItem('isLoggedIn', 'true');
            router.push('/dashboard');
        } catch (error) {
            alert('Login failed. Please check your credentials.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen w-full flex items-center justify-center relative overflow-hidden font-sans text-white">
            <NetworkBackground />

            {/* Layout Container */}
            <div className="relative z-10 w-full max-w-md p-8">

                {/* Glass Card */}
                <div className="glass-card p-10 relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 via-transparent to-blue-500/5 pointer-events-none" />

                    <div className="relative z-10 space-y-8">
                        <div className="text-center space-y-3">
                            <h1 className="text-4xl font-extralight tracking-[0.25em] text-white uppercase">
                                User <span className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">Login</span>
                            </h1>
                            <div className="h-[1px] w-24 bg-gradient-to-r from-transparent via-purple-500/50 to-transparent mx-auto" />
                        </div>

                        <form className="space-y-6" onSubmit={handleSubmit}>
                            <div className="space-y-5">
                                <Input
                                    label="Email Address"
                                    icon={Mail}
                                    placeholder="name@example.com"
                                    autoComplete="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="bg-white/5 border-white/5 focus:bg-white/10"
                                />

                                <Input
                                    label="Password"
                                    icon={Lock}
                                    type="password"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="bg-white/5 border-white/5 focus:bg-white/10"
                                />
                            </div>

                            <div className="flex items-center justify-between text-xs px-1">
                                <label className="flex items-center gap-2 cursor-pointer group select-none">
                                    <div className={`w-4 h-4 rounded-md border transition-all duration-300 flex items-center justify-center ${rememberMe ? 'bg-purple-500 border-purple-500 shadow-lg shadow-purple-500/20' : 'border-white/20 group-hover:border-white/30'}`}>
                                        {rememberMe && <ArrowRight size={10} className="text-white rotate-[-45deg]" />}
                                    </div>
                                    <input
                                        type="checkbox"
                                        className="hidden"
                                        checked={rememberMe}
                                        onChange={(e) => setRememberMe(e.target.checked)}
                                    />
                                    <span className="text-gray-400 group-hover:text-gray-300 transition-colors">Remember me</span>
                                </label>
                                <Link href="#" className="text-purple-400/80 hover:text-purple-300 transition-all hover:tracking-wide">
                                    Forgot password?
                                </Link>
                            </div>

                            <Button
                                className="w-full py-7 text-sm tracking-[0.2em] uppercase font-black bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 shadow-xl shadow-purple-900/40 rounded-xl transition-all duration-500 hover:scale-[1.02] active:scale-95 group overflow-hidden relative"
                                isLoading={isLoading}
                                type="submit"
                            >
                                <span className="relative z-10 flex items-center justify-center gap-2">
                                    Sign In <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                                </span>
                                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:animate-shimmer" />
                            </Button>
                        </form>

                        <div className="relative">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent" />
                            </div>
                            <div className="relative flex justify-center text-[10px] uppercase tracking-[0.3em]">
                                <span className="px-4 text-gray-500">Secure Access</span>
                            </div>
                        </div>

                        <div className="text-center space-y-4">
                            <p className="text-gray-500 text-xs">
                                New to the platform?
                                <Link href="/register" className="text-purple-400 hover:text-purple-300 ml-2 font-medium transition-all underline decoration-purple-400/20 underline-offset-4 hover:decoration-purple-400">
                                    Create Account
                                </Link>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

