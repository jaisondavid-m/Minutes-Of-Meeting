import { useState } from 'react';
import { useAuthStore } from '../store/authStore';


// Colored Google Icon SVG
function GoogleIcon() {
  return (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
      />
    </svg>
  );
}

function EyeIcon({ open }) {
  return open ? (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-[18px] w-[18px]">
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-[18px] w-[18px]">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12c1.292 4.338 5.31 7.5 10.066 7.5.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
    </svg>
  );
}

export default function Login({ onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const login = useAuthStore((state) => state.login);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(email, password);
      if (onLoginSuccess) {
        onLoginSuccess(user);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="h-screen w-screen overflow-hidden flex items-center justify-center bg-[#EBF0F6] px-4">
      <div className="w-full max-w-[420px] rounded-2xl bg-white px-8 py-8 shadow-[0_10px_30px_rgba(0,0,0,0.06)] border border-slate-100/80">
        
        {/* Logo and Brand */}
        <div className="flex flex-col items-center justify-center mb-4">
          <img src="/image.png" alt="Meeting Management Portal Logo" className="h-24 max-h-[100px] w-auto object-contain" />
        </div>

        {/* Highlighted Welcome Text */}
        <div className="text-center mb-6">
          <h2 className="text-xl font-bold text-[#7C5DFA] tracking-tight">
            Hi, Welcome Back!
          </h2>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            Sign in to access your meeting management portal
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Username Field */}
          <div>
            <label className="block text-[11px] font-bold text-[#1E293B] uppercase tracking-wider mb-1.5">
              Username
            </label>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              className="w-full rounded-lg border border-slate-200/60 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#1E293B] outline-none placeholder:text-[#A0AEC0] focus:bg-white focus:border-[#7C5DFA] focus:ring-2 focus:ring-[#7C5DFA]/20 transition-all"
            />
          </div>

          {/* Password Field */}
          <div>
            <label className="block text-[11px] font-bold text-[#1E293B] uppercase tracking-wider mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-lg border border-slate-200/60 bg-[#F8FAFC] px-3.5 py-2.5 pr-10 text-sm text-[#1E293B] outline-none placeholder:text-[#A0AEC0] focus:bg-white focus:border-[#7C5DFA] focus:ring-2 focus:ring-[#7C5DFA]/20 transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute inset-y-0 right-3 flex items-center text-[#8A93A6] hover:text-[#1E293B] transition-colors"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                <EyeIcon open={showPassword} />
              </button>
            </div>
          </div>

          {error && (
            <p role="alert" className="border-l-2 border-[#EA4335] pl-3 py-0.5 text-xs text-[#EA4335] font-semibold">
              {error}
            </p>
          )}

          {/* Login Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#7C5DFA] hover:bg-[#684FE3] text-white py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 shadow-sm active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 mt-1"
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        {/* Or Divider */}
        <div className="flex items-center my-5">
          <div className="flex-grow border-t border-slate-200"></div>
          <span className="mx-3 text-[11px] text-slate-400 font-medium uppercase tracking-wider">Or</span>
          <div className="flex-grow border-t border-slate-200"></div>
        </div>

        {/* Quick Sign-In Option from Reference */}
        <div 
          onClick={() => {
            setEmail('iqac@bitsathy.ac.in');
          }}
          className="w-full border border-slate-200 hover:border-slate-300 bg-slate-50/50 hover:bg-slate-100/80 rounded-xl p-2.5 flex items-center justify-between cursor-pointer transition-all duration-200"
        >
          <div className="flex items-center">
            {/* Avatar Circle */}
            <div className="h-8 w-8 rounded-full bg-[#7C5DFA] text-white flex items-center justify-center font-bold text-xs mr-3 shadow-sm">
              I
            </div>
            <div className="text-left">
              <p className="text-xs font-semibold text-slate-700 leading-tight">Sign in as IQAC</p>
              <p className="text-[11px] text-slate-500 font-medium leading-tight">iqac@bitsathy.ac.in</p>
            </div>
          </div>
          <GoogleIcon />
        </div>

      </div>
    </div>
  );
}