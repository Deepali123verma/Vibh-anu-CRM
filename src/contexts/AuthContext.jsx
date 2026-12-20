import { createContext, useContext, useEffect, useState, useCallback } from "react";
import {
  login as loginApi,
  fetchCurrentUser as fetchCurrentUserApi,
  logout as logoutApi,
  getToken,
  setToken,
  removeToken,
} from "../api/auth.js";

const AuthContext = createContext(undefined);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setTokenState] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = useCallback(async () => {
    const currentToken = getToken();
    if (!currentToken) {
      setUser(null);
      setTokenState(null);
      setLoading(false);
      return;
    }
    try {
      const profile = await fetchCurrentUserApi(currentToken);
      setUser(profile);
      setTokenState(currentToken);
    } catch {
      setUser(null);
      setTokenState(null);
      removeToken();
    } finally {
      setLoading(false);
    }
  }, []);

  const login = useCallback(
    async (email, password) => {
      const data = await loginApi(email, password);
      setTokenState(data.access_token);
      setToken(data.access_token);
      await fetchProfile();
    },
    [fetchProfile],
  );

  useEffect(() => {
    const storedToken = getToken();
    if (storedToken) {
      setTokenState(storedToken);
      fetchProfile();
    } else {
      setLoading(false);
    }
  }, [fetchProfile]);

  const logout = useCallback(() => {
    logoutApi();
    setUser(null);
    setTokenState(null);
    setLoading(false);
  }, []);

  const isAuthenticated = !!token && !!user;

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated,
        login,
        logout,
        fetchProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
