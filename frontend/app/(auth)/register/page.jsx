"use client";
import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Mail, Lock, User, ArrowRight, Chrome } from 'lucide-react';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { authService } from '@/services/api';
import NetworkBackground from '@/components/ui/NetworkBackground';

export default function RegisterPage() {
    const router = useRouter();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (password !== confirmPassword) {
            alert('Passwords do not match!');
            return;
        }

        setIsLoading(true);
        try {
            console.log('Attempting registration with:', { name, email });
            const response = await authService.register(name, email, password);
            console.log('Registration successful:', response);
            localStorage.setItem('isLoggedIn', 'true');
            router.push('/dashboard');
        } catch (error) {
            console.error('Registration error:', error);
            console.error('Error response:', error.response?.data);
            const errorMessage = error.response?.data?.detail || error.message || 'Registration failed. Please try again.';
            alert(errorMessage);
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
                                Create <span className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">Account</span>
                            </h1>
                            <div className="h-[1px] w-24 bg-gradient-to-r from-transparent via-purple-500/50 to-transparent mx-auto" />
                        </div>

                        <form className="space-y-6" onSubmit={handleSubmit}>
                            <div className="grid grid-cols-1 gap-5">
                                <Input
                                    label="Full Name"
                                    icon={User}
                                    placeholder="John Doe"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="bg-white/5 border-white/5 focus:bg-white/10"
                                    required
                                />

                                <Input
                                    label="Email Address"
                                    icon={Mail}
                                    type="email"
                                    placeholder="john@example.com"
                                    autoComplete="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="bg-white/5 border-white/5 focus:bg-white/10"
                                    required
                                />

                                <div className="grid grid-cols-2 gap-4">
                                    <Input
                                        label="Password"
                                        icon={Lock}
                                        type="password"
                                        placeholder="••••••••"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="bg-white/5 border-white/5 focus:bg-white/10"
                                        required
                                    />
                                    <Input
                                        label="Confirm"
                                        icon={Lock}
                                        type="password"
                                        placeholder="••••••••"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        className="bg-white/5 border-white/5 focus:bg-white/10"
                                        required
                                    />
                                </div>
                            </div>

                            <Button
                                className="w-full py-7 text-sm tracking-[0.2em] uppercase font-black bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 shadow-xl shadow-purple-900/40 rounded-xl transition-all duration-500 hover:scale-[1.02] active:scale-95 group overflow-hidden relative"
                                isLoading={isLoading}
                                type="submit"
                            >
                                <span className="relative z-10 flex items-center justify-center gap-2">
                                    Get Started <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                                </span>
                                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:animate-shimmer" />
                            </Button>
                        </form>

                        <div className="relative">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent" />
                            </div>
                            <div className="relative flex justify-center text-[10px] uppercase tracking-[0.3em]">
                                <span className="px-4 text-gray-500">Fast Registration</span>
                            </div>
                        </div>

                        <div className="text-center space-y-4">
                            <p className="text-gray-500 text-xs">
                                Already have an account?
                                <Link href="/login" className="text-purple-400 hover:text-purple-300 ml-2 font-medium transition-all underline decoration-purple-400/20 underline-offset-4 hover:decoration-purple-400">
                                    Sign In Instead
                                </Link>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
