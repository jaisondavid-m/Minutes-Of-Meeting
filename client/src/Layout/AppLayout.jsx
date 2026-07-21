import { useState } from 'react';
import Sidebar from './Sidebar';

// Hamburger / close icon for mobile toggle
function MenuIcon({ open }) {
  return open ? (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  ) : (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  );
}

export default function AppLayout({ user, logout, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="flex h-screen overflow-hidden bg-[#EBF0F6]">
      {/* ── Sidebar ── */}
      <Sidebar
        collapsed={!sidebarOpen}
        onToggle={() => setSidebarOpen((v) => !v)}
        user={user}
      />

      {/* ── Right side: topbar + content ── */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        {/* Topbar */}
        <header className="flex-shrink-0 h-14 bg-white border-b border-slate-200/80 flex items-center justify-between px-4 shadow-[0_1px_0_rgba(0,0,0,0.04)]">
          {/* Left: Toggle + breadcrumb */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen((v) => !v)}
              className="p-1.5 rounded-lg text-slate-500 hover:text-[#7C5DFA] hover:bg-[#7C5DFA]/8 transition-all duration-150"
              aria-label="Toggle sidebar"
            >
              <MenuIcon open={sidebarOpen} />
            </button>
            <div className="hidden sm:flex items-center gap-2 text-[12px] text-slate-400">
              <span className="font-semibold text-slate-700 tracking-wide uppercase text-[11px]">
                Meeting Management
              </span>
              <span className="text-slate-300">·</span>
              <span className="text-slate-400 uppercase tracking-wider text-[10px]">
                Institutional Portal
              </span>
            </div>
          </div>

          {/* Right: user + sign out */}
          <div className="flex items-center gap-3">
            {/* Notification bell */}
            <button className="relative p-1.5 rounded-lg text-slate-400 hover:text-[#7C5DFA] hover:bg-[#7C5DFA]/8 transition-all duration-150">
              <svg className="h-4.5 w-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              {/* Red dot indicator */}
              <span className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-[#7C5DFA]" />
            </button>

            {/* Divider */}
            <div className="h-5 w-px bg-slate-200" />

            {/* User info */}
            <div className="hidden sm:flex items-center gap-2">
              <div className="text-right">
                <p className="text-[12px] font-semibold text-slate-700 leading-tight">{user?.name}</p>
                <p className="text-[10.5px] text-slate-400 leading-tight capitalize">{user?.role}</p>
              </div>
              <div className="h-8 w-8 rounded-full bg-[#7C5DFA] text-white flex items-center justify-center text-xs font-bold shadow-sm shadow-[#7C5DFA]/30">
                {user?.name?.[0]?.toUpperCase() ?? 'U'}
              </div>
            </div>

            {/* Sign out */}
            <button
              onClick={logout}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-[11.5px] font-semibold text-slate-600 hover:border-[#7C5DFA] hover:text-[#7C5DFA] hover:bg-[#7C5DFA]/6 transition-all duration-150 uppercase tracking-wide"
            >
              <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </header>

        {/* ── Page content ── */}
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
