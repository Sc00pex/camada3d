import { createContext, useContext, useEffect, useState } from 'react';
import { api, readSession, saveSession } from '../api';

const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [session, setSession] = useState(readSession);
  const [checking, setChecking] = useState(Boolean(session));
  const [expired, setExpired] = useState(false);
  useEffect(() => {
    const unauthorized = () => {
      setSession(null);
      setExpired(true);
      setChecking(false);
    };
    window.addEventListener('camada:unauthorized', unauthorized);
    return () => window.removeEventListener('camada:unauthorized', unauthorized);
  }, []);
  useEffect(() => {
    if (!session) {
      setChecking(false);
      return;
    }
    let active = true;
    api
      .get('/api/me')
      .then(({ data }) => {
        if (active) setSession((current) => (current ? { ...current, user: data } : current));
      })
      .catch(() => {})
      .finally(() => {
        if (active) setChecking(false);
      });
    return () => {
      active = false;
    };
  }, [session?.token]);
  const login = (data) => {
    saveSession(data);
    setSession(data);
    setExpired(false);
  };
  const logout = () => {
    saveSession(null);
    setSession(null);
    setExpired(false);
  };
  return (
    <AuthContext.Provider value={{ user: session?.user, checking, expired, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
export const useAuth = () => useContext(AuthContext);
