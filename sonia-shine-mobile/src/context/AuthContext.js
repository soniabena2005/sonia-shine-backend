import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import * as SecureStore from "expo-secure-store";
import { request } from "../api/client";

const TOKEN_KEY = "sonia-shine-token";
const USER_KEY = "sonia-shine-user";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState({ user: null, token: null });
  const [guest, setGuest] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function restore() {
      try {
        const token = await SecureStore.getItemAsync(TOKEN_KEY);
        const rawUser = await SecureStore.getItemAsync(USER_KEY);
        if (token && rawUser) setSession({ token, user: JSON.parse(rawUser) });
      } catch {
        setSession({ user: null, token: null });
      } finally {
        setLoading(false);
      }
    }
    restore();
  }, []);

  const login = useCallback(async (email, password) => {
    const res = await request("/auth/login", { method: "POST", body: { email, password } });
    const { token, user } = res.data;
    await SecureStore.setItemAsync(TOKEN_KEY, token);
    await SecureStore.setItemAsync(USER_KEY, JSON.stringify(user));
    setGuest(false);
    setSession({ token, user });
    return user;
  }, []);

  const register = useCallback(async (name, email, password) => {
    const res = await request("/auth/register", { method: "POST", body: { name, email, password } });
    return res.data.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await SecureStore.deleteItemAsync(TOKEN_KEY);
      await SecureStore.deleteItemAsync(USER_KEY);
    } catch {
      // the session is cleared in memory anyway
    }
    setGuest(false);
    setSession({ user: null, token: null });
  }, []);

  const continueAsGuest = useCallback(() => setGuest(true), []);
  const leaveGuest = useCallback(() => setGuest(false), []);

  const authRequest = useCallback(
    async (path, options = {}) => {
      try {
        return await request(path, { ...options, token: session.token });
      } catch (err) {
        if (err.status === 401) await logout();
        throw err;
      }
    },
    [session.token, logout]
  );

  const value = useMemo(
    () => ({
      user: session.user,
      token: session.token,
      isAdmin: session.user?.role === "admin",
      guest,
      loading,
      login,
      register,
      logout,
      continueAsGuest,
      leaveGuest,
      authRequest,
    }),
    [session, guest, loading, login, register, logout, continueAsGuest, leaveGuest, authRequest]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
