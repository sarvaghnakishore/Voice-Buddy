"use client";
import React from 'react';
import Sidebar from '@/components/common/Sidebar';
import Topbar from '@/components/common/Topbar';
import { SidebarProvider } from '@/context/SidebarContext';

export default function DashboardLayout({ children }) {
  return (
    <SidebarProvider>
      <div className="flex h-screen bg-[#0F0c29] text-white overflow-hidden font-sans">
        <Sidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <Topbar />
          <main className="flex-1 overflow-y-auto p-4 md:p-8 relative">
            {/* Background Ambits */}
            <div className="fixed top-0 left-0 w-full h-full pointer-events-none z-0 overflow-hidden">
              <div className="absolute top-[20%] left-[30%] w-[600px] h-[600px] bg-vb-primary/10 rounded-full blur-[120px]" />
              <div className="absolute bottom-[10%] right-[10%] w-[500px] h-[500px] bg-vb-secondary/10 rounded-full blur-[100px]" />
            </div>

            <div className="relative z-10">
              {children}
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
