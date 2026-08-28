import React from 'react';

export default function AuthLayout({ children }) {
    return (
        <div className="min-h-screen w-full flex items-center justify-center app-bg p-4 md:p-0">
            {children}
        </div>
    );
}
