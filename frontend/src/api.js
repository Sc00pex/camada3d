import axios from 'axios';

const SESSION_KEY = 'camada3d.session';
export function readSession() {
  try {
    const session = JSON.parse(sessionStorage.getItem(SESSION_KEY));
    return session?.token && new Date(session.expiresAt).getTime() > Date.now() ? session : null;
  } catch {
    return null;
  }
}
export function saveSession(session) {
  if (session) sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  else sessionStorage.removeItem(SESSION_KEY);
}

export const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '', timeout: 20000 });
api.interceptors.request.use((config) => {
  const session = readSession();
  if (session) config.headers.Authorization = `Bearer ${session.token}`;
  return config;
});
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && error.config?.url?.startsWith('/api/')) {
      saveSession(null);
      window.dispatchEvent(new Event('camada:unauthorized'));
    }
    return Promise.reject(error);
  },
);
export function errorMessage(error) {
  if (!error.response)
    return 'Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.';
  return error.response.data?.message || 'Não foi possível concluir a operação. Tente novamente.';
}
