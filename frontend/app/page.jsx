"use client";
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function RootPage() {
    const router = useRouter();

    useEffect(() => {
        // Check if user has a valid token (not just the flag)
        const token = localStorage.getItem('token');

        if (token) {
            router.push('/dashboard');
        } else {
            // Clear any stale login flag
            localStorage.removeItem('isLoggedIn');
            router.push('/login');
        }
    }, [router]);

    return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="text-white">Loading...</div>
        </div>
    );
}
