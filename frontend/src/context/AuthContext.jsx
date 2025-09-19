import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

export const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null); // { token, role, name, email }
  const [loading, setLoading] = useState(true);
  const [authToken, setauthToken] = useState(null);

  //Retain user info on reload
  useEffect(() => {
    const storedToken = localStorage.getItem("authToken");
    const storedUser = localStorage.getItem("user");

    if (storedToken && storedUser) {
      setauthToken(storedToken);
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  // Load user from localStorage on app start
  // useEffect(() => {
  //   const storedUser = localStorage.getItem('user');
  //   if (storedUser) {
  //     setUser(JSON.parse(storedUser));
  //   }
  //   setLoading(false);
  // }, []);

  // Login function
  const login = async (email, password) => {
    try {
      const res = await axios.post('http://localhost:5000/api/auth/login', { email, password });
      const token = res.data.token;

      const payload = JSON.parse(atob(token.split('.')[1]));
      const userData = {
        token,
        id: payload.id,
        role: payload.role,
        name: payload.name,
        email: payload.email,
      };
      setauthToken(token);
      localStorage.setItem("authToken", token);
      setUser(userData);
      localStorage.setItem('user', JSON.stringify(userData));
      return { success: true };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || error.message };
    }
  };

  // Logout function
  const logout = () => {
    setUser(null);
    setauthToken(null);
    localStorage.removeItem('user');
    localStorage.removeItem('authToken');
  };

  // Auth headers for API requests
  const authHeaders = () => ({
    headers: { Authorization: `Bearer ${authToken}` },
  });


  return (
    <AuthContext.Provider value={{ user, loading, login, logout, authHeaders }}>
      {children}
    </AuthContext.Provider>
  );
};
