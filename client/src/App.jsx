import { useEffect } from 'react';
import { useAuthStore } from './store/authStore';
import Login from './pages/Login';

// A decorative badge for clearances and roles
function ClearanceBadge({ label, active, colorClass = 'bg-amber-100 text-amber-800 border-amber-200' }) {
  if (!active) return null;
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold uppercase tracking-wider rounded-full border ${colorClass}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {label}
    </span>
  );
}

export default function App() {
  const { user, isAuthenticated, loading, checkAuth, logout } = useAuthStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // Premium loading view matching college letterhead aesthetic
  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#EEF1F6]">
        <div className="relative flex items-center justify-center">
          <div className="h-12 w-12 animate-spin rounded-full border-[3px] border-[#D8DEE8] border-t-[#16233D]" />
        </div>
        <p className="mt-4 font-serif text-sm tracking-[0.2em] text-[#16233D] uppercase animate-pulse">
          Verifying Session...
        </p>
      </div>
    );
  }

  // Unauthenticated view
  if (!isAuthenticated) {
    return <Login />;
  }

  // Authenticated View - Premium Dashboard Panel
  return (
    <div className="min-h-screen bg-[#EEF1F6] text-[#16233D] flex flex-col font-sans">
      {/* Top Header / Letterhead Bar */}
      <header className="bg-white border-b border-[#D8DEE8] px-6 py-4 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <img src="/image.png" alt="Meeting Management Portal Logo" className="h-10 w-auto object-contain" />
            <div>
              <h1 className="font-serif text-lg leading-tight tracking-[0.12em] text-[#16233D] uppercase">
                Meeting Management
              </h1>
              <p className="text-[10px] uppercase tracking-[0.1em] text-[#8A93A6]">
                Institutional Portal
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-semibold">{user.name}</p>
              <p className="text-xs text-[#8A93A6] lowercase">{user.email}</p>
            </div>
            <button
              onClick={logout}
              className="bg-transparent border border-[#16233D] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#16233D] hover:bg-[#16233D] hover:text-white transition-all duration-300"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Layout */}
      <main className="flex-grow max-w-5xl w-full mx-auto px-4 py-12">
        <div className="bg-white border border-[#D8DEE8] shadow-[0_12px_24px_-12px_rgba(22,35,61,0.08)] overflow-hidden transition-all">
          
          {/* Accent strip */}
          <div className="h-1 bg-[#A9812F]" />
          
          {/* Card Header */}
          <div className="p-8 border-b border-[#D8DEE8] bg-slate-50/50 flex justify-between items-start">
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#A9812F]">
                Active Session profile
              </span>
              <h2 className="font-serif text-3xl mt-1 tracking-tight text-[#16233D]">
                Welcome Back, {user.name}
              </h2>
            </div>
            <span className="inline-flex items-center px-3 py-1 rounded bg-[#16233D]/5 border border-[#16233D]/10 text-xs font-bold uppercase tracking-wider text-[#16233D]">
              Role: {user.role}
            </span>
          </div>

          {/* Card Details grid */}
          <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Account Details */}
            <div className="space-y-5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#8A93A6] border-b border-[#EEF1F6] pb-2">
                User Details
              </h3>
              
              <div className="grid grid-cols-3 gap-2 text-sm">
                <span className="text-[#8A93A6]">Unique ID:</span>
                <span className="col-span-2 font-mono font-medium">{user.id}</span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-sm">
                <span className="text-[#8A93A6]">Full Name:</span>
                <span className="col-span-2 font-medium">{user.name}</span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-sm">
                <span className="text-[#8A93A6]">Email Address:</span>
                <span className="col-span-2 font-medium">{user.email}</span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-sm">
                <span className="text-[#8A93A6]">Department:</span>
                <span className="col-span-2 font-medium text-[#A9812F]">
                  {user.dept_id ? `Dept ID: ${user.dept_id}` : 'None Assigned (Admin / Council)'}
                </span>
              </div>
            </div>

            {/* Clearance & Membership status */}
            <div className="space-y-5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#8A93A6] border-b border-[#EEF1F6] pb-2">
                Clearances & Groups
              </h3>

              <div className="flex flex-wrap gap-2 pt-1">
                {user.role === 'admin' && (
                  <ClearanceBadge label="System Admin" active={true} colorClass="bg-red-50 text-red-700 border-red-200" />
                )}
                {user.role === 'academic_council' && (
                  <ClearanceBadge label="Academic Council" active={true} colorClass="bg-indigo-50 text-indigo-700 border-indigo-200" />
                )}
                <ClearanceBadge label="IQAC Member" active={user.is_iqac_member} />
                <ClearanceBadge label="BOS Member" active={user.is_bos_member} colorClass="bg-teal-50 text-teal-800 border-teal-200" />
                
                {!user.is_iqac_member && !user.is_bos_member && user.role !== 'admin' && user.role !== 'academic_council' && (
                  <p className="text-sm text-[#8A93A6] italic">
                    No active committee credentials or board memberships found.
                  </p>
                )}
              </div>

              <div className="bg-slate-50 p-4 border border-[#D8DEE8] mt-4">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[#16233D] mb-1">
                  Access Notice
                </h4>
                <p className="text-xs text-[#6B7386] leading-relaxed">
                  Your credentials grant access to specific minutes, resolutions, and meeting notices according to committee clearances. Contact the administrator to adjust your assignments.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-6 border-t border-[#D8DEE8] text-center text-xs text-[#8A93A6]">
        &copy; {new Date().getFullYear()} Meeting Management System. All rights reserved.
      </footer>
    </div>
  );
}