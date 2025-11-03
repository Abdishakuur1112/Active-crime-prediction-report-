import React, { createContext, useState, useContext, useEffect } from 'react';
import api from '../services/api';
import { toast } from 'react-hot-toast';
import { jwtDecode } from 'jwt-decode';
import { io } from 'socket.io-client';

const AuthContext = createContext(null);
const SOCKET_SERVER_URL = 'http://localhost:5001';

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [socket, setSocket] = useState(null);
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const decoded = jwtDecode(token);
        if (decoded.exp * 1000 < Date.now()) {
          localStorage.removeItem('token');
        } else {
          setUser(decoded.user);
          setIsAuthenticated(true);
          const newSocket = io(SOCKET_SERVER_URL);
          setSocket(newSocket);
        }
      } catch (err) {
        localStorage.removeItem('token');
      }
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (socket) {
      socket.on('new_alert', (report) => {
        setAlerts((prevAlerts) => [report, ...prevAlerts]);
        toast.error(`HIGH-RISK ALERT: ${report.category} reported.`, {
          duration: 6000,
          icon: '🚨',
        });
      });
      return () => {
        socket.off('new_alert');
      };
    }
  }, [socket]);

  const login = async (email, password) => {
    try {
      const res = await api.post('/auth/login', { email, password });
      const { token } = res.data;
      localStorage.setItem('token', token);
      const decoded = jwtDecode(token);
      setUser(decoded.user);
      setIsAuthenticated(true);
      const newSocket = io(SOCKET_SERVER_URL);
      setSocket(newSocket);
      toast.success('Logged in successfully!');
    } catch (err) {
      toast.error(err.response?.data?.msg || 'Login failed');
      throw new Error('Login Failed');
    }
  };

  const register = async (name, email, password) => {
    try {
      const res = await api.post('/auth/register', { name, email, password });
      const { token } = res.data;
      localStorage.setItem('token', token);
      const decoded = jwtDecode(token);
      setUser(decoded.user);
      setIsAuthenticated(true);
      const newSocket = io(SOCKET_SERVER_URL);
      setSocket(newSocket);
      toast.success('Registered successfully!');
    } catch (err) {
      toast.error(err.response?.data?.msg || 'Registration failed');
      throw new Error('Registration Failed');
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setIsAuthenticated(false);
    if (socket) {
      socket.disconnect();
      setSocket(null);
    }
    setAlerts([]);
    toast.success('Logged out');
  };

  const value = {
    isAuthenticated,
    user,
    loading,
    alerts,
    setAlerts,
    login,
    register,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};