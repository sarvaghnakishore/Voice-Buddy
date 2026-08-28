"use client";
import React, { useState } from 'react';
import { Search, Bell, Menu } from 'lucide-react';
import { useSidebar } from '@/context/SidebarContext';

const Topbar = () => {
  const { toggleMobileMenu } = useSidebar();
  const [notifOpen, setNotifOpen] = useState(false);

  return (
    <header className="h-[68px] px-6 flex items-center justify-between bg-[#120f1f]/80 backdrop-blur-md border-b border-white/5 z-10 sticky top-0">
      {/* Mobile Menu Toggle */}
      <button
        onClick={toggleMobileMenu}
        className="md:hidden p-2 -ml-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-xl transition-all"
        aria-label="Toggle Menu"
      >
        <Menu size={22} />
      </button>

      {/* Search Bar */}
      <div className="w-80 hidden md:block">
        <div className="relative group">
          <Search
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-vb-primary transition-colors"
            size={16}
          />
          <input
            type="text"
            placeholder="Search transcripts, summaries..."
            suppressHydrationWarning
            className="w-full bg-white/4 border border-white/8 rounded-xl py-2.5 pl-10 pr-4 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-vb-primary/50 focus:ring-1 focus:ring-vb-primary/20 transition-all"
          />
          <kbd className="absolute right-3 top-1/2 -translate-y-1/2 hidden group-focus-within:hidden xl:flex items-center gap-1 text-[10px] text-gray-600 bg-white/5 border border-white/8 rounded px-1.5 py-0.5 font-mono">
            ⌘K
          </kbd>
        </div>
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-3 ml-auto md:ml-0">
        {/* Notifications */}
        <div className="relative">
          <button
            suppressHydrationWarning
            onClick={() => setNotifOpen(!notifOpen)}
            className="relative p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-xl transition-all"
          >
            <Bell size={20} />
            <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-[#120f1f] animate-pulse" />
          </button>

          {notifOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setNotifOpen(false)} />
              <div className="absolute right-0 top-12 z-20 w-72 glass-card rounded-2xl border border-white/10 shadow-2xl overflow-hidden">
                <div className="px-4 py-3 border-b border-white/5 flex items-center justify-between">
                  <p className="text-sm font-semibold text-white">Notifications</p>
                  <span className="text-xs bg-red-500/20 text-red-400 px-2 py-0.5 rounded-full">1 new</span>
                </div>
                <div className="p-4">
                  <div className="flex gap-3 p-3 rounded-xl hover:bg-white/5 transition-colors cursor-pointer">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-emerald-400 text-sm">✓</span>
                    </div>
                    <div>
                      <p className="text-sm text-white font-medium">Transcript ready</p>
                      <p className="text-xs text-gray-500 mt-0.5">Product Strategy Meeting is done processing.</p>
                      <p className="text-xs text-gray-600 mt-1">2 minutes ago</p>
                    </div>
                  </div>
                </div>
                <div className="px-4 py-2.5 border-t border-white/5 text-center">
                  <button className="text-xs text-vb-secondary hover:text-white transition-colors">View all notifications</button>
                </div>
              </div>
            </>
          )}
        </div>

        {/* User Avatar */}
        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-500 to-pink-500 p-[2px] cursor-pointer hover:scale-105 transition-transform">
          <img
            src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix"
            alt="User"
            className="w-full h-full rounded-full bg-[#120f1f]"
          />
        </div>
      </div>
    </header>
  );
};

export default Topbar;
