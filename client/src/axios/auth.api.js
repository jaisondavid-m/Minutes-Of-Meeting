import api from './api';

// login handles authenticating the user. The HTTP-only token cookie 
// is set automatically by the backend.
export async function login(email, password) {
  const { data } = await api.post('/auth/login', { email, password });
  return data; // returns { user } (token is in HTTP-only cookie)
}

// logout clears the server-side cookie and updates state.
export async function logout() {
  const { data } = await api.post('/auth/logout');
  return data;
}

// getMe fetches the currently authenticated user's details based on the cookie.
export async function getMe() {
  const { data } = await api.get('/auth/me');
  return data; // returns user payload
}