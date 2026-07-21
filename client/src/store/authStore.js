import { create } from 'zustand';
import { login as apiLogin, logout as apiLogout, getMe } from '../axios/auth.api';

// useAuthStore manages the client-side authentication state using Zustand.
export const useAuthStore = create((set) => ({
  user: null,
  isAuthenticated: false,
  loading: true,
  error: null,

  // checkAuth performs a session check on application mount.
  // It reads the HTTP-only cookie by calling the `/auth/me` endpoint.
  checkAuth: async () => {
    set({ loading: true, error: null });
    try {
      const user = await getMe();
      if (user) {
        set({ user, isAuthenticated: true, loading: false });
      } else {
        set({ user: null, isAuthenticated: false, loading: false });
      }
    } catch (err) {
      // Failed check means no active session, which is normal on first load
      set({ user: null, isAuthenticated: false, loading: false });
    }
  },

  // login authenticates the user, setting the HTTP-only cookie and store state.
  login: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const data = await apiLogin(email, password);
      set({ user: data.user, isAuthenticated: true, loading: false });
      return data.user;
    } catch (err) {
      const errMsg = err.response?.data?.error || 'Invalid credentials or connection error';
      set({ error: errMsg, loading: false });
      throw err;
    }
  },

  // logout terminates the session, clearing the cookie and state.
  logout: async () => {
    set({ loading: true });
    try {
      await apiLogout();
    } catch (err) {
      console.error('Logout server request failed, resetting client state:', err);
    } finally {
      set({ user: null, isAuthenticated: false, loading: false, error: null });
    }
  },
}));
