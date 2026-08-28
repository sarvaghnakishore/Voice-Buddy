"use client";
import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Mic, FileText, Sparkles, Settings, LogOut, X } from 'lucide-react';
import { useSidebar } from '@/context/SidebarContext';

const navItems = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Record', path: '/record', icon: Mic },
  { name: 'Transcripts', path: '/transcripts', icon: FileText },
  { name: 'Summaries', path: '/summaries', icon: Sparkles },
  { name: 'Settings', path: '/settings', icon: Settings },
];

const Sidebar = () => {
  const pathname = usePathname();
  const { isMobileMenuOpen, closeMobileMenu } = useSidebar();

  const overlayClasses = isMobileMenuOpen
    ? "fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden transition-opacity duration-300 opacity-100"
    : "fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden transition-opacity duration-300 opacity-0 pointer-events-none";

  const sidebarClasses = `
    fixed md:static inset-y-0 left-0 z-50
    w-[272px] h-screen flex flex-col
    border-r border-white/5 bg-[#120f1f]/95 backdrop-blur-xl
    transition-transform duration-300 ease-in-out
    ${isMobileMenuOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
  `;

  return (
    <>
      <div className={overlayClasses} onClick={closeMobileMenu} />

      <aside className={sidebarClasses}>
        {/* ── Logo ── */}
        <div className="h-[68px] flex items-center justify-between px-6 border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-vb-primary to-vb-secondary flex items-center justify-center shadow-lg shadow-vb-primary/30">
              <Mic size={16} className="text-white" />
            </div>
            <h1 className="text-lg font-bold text-white tracking-tight">
              Voice<span className="text-vb-secondary">Buddy</span>
            </h1>
          </div>
          <button
            onClick={closeMobileMenu}
            className="md:hidden p-1.5 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* ── Nav ── */}
        <nav className="flex-1 py-6 px-3 space-y-1 overflow-y-auto custom-scrollbar">
          <p className="text-[10px] uppercase tracking-widest text-gray-600 font-semibold px-3 mb-3">Main Menu</p>
          {navItems.map((item) => {
            const isActive = pathname === item.path || pathname.startsWith(item.path + '/');
            return (
              <Link
                key={item.path}
                href={item.path}
                onClick={closeMobileMenu}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group relative
                  ${isActive
                    ? 'bg-vb-primary/20 text-white border border-vb-primary/30'
                    : 'text-gray-400 hover:bg-white/5 hover:text-white border border-transparent'
                  }`}
              >
                {isActive && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-vb-secondary rounded-r-full" />
                )}
                <item.icon
                  size={18}
                  className={`transition-colors flex-shrink-0 ${isActive ? 'text-vb-secondary' : 'text-gray-500 group-hover:text-gray-300'}`}
                />
                <span className="font-medium text-sm">{item.name}</span>
                {isActive && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full bg-vb-secondary shadow-[0_0_6px_rgba(167,139,250,0.8)]" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* ── Usage Progress ── */}
        <div className="px-4 pb-3">
          <div className="bg-white/3 border border-white/5 rounded-2xl p-4">
            <div className="flex justify-between items-center mb-2">
              <p className="text-xs text-gray-400 font-medium">Minutes Used</p>
              <p className="text-xs font-bold text-white">450 <span className="text-gray-600 font-normal">/ 1,000</span></p>
            </div>
            <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-vb-primary to-vb-secondary rounded-full transition-all"
                style={{ width: '45%' }}
              />
            </div>
            <p className="text-[10px] text-gray-600 mt-2">550 min remaining on your plan</p>
          </div>
        </div>

        {/* ── User Section ── */}
        <div className="p-4 border-t border-white/5">
          <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-colors group cursor-pointer">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-500 to-pink-500 p-[2px] flex-shrink-0">
              <img
                src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix"
                alt="User"
                className="w-full h-full rounded-full bg-[#1a1a2e]"
              />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white truncate">Sarva Developer</p>
              <p className="text-xs text-vb-secondary/70 truncate">Pro Plan</p>
            </div>
            <LogOut size={16} className="text-gray-600 group-hover:text-red-400 transition-colors flex-shrink-0" />
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
