import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/api';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(null);
  const navigate = useNavigate();

  const fetchUser = useCallback(async () => {
    try {
      const { data } = await authService.getMe();
      setUser(data.user);
      setToken(data.token || null);
    } catch (error) {
      setUser(null);
      setToken(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  useEffect(() => {
    if (!user) return;

    const interval = setInterval(async () => {
      try {
        await authService.refresh();
      } catch (error) {
        console.error('Failed to refresh token:', error);
      }
    }, 14 * 60 * 1000);

    return () => clearInterval(interval);
  }, [user]);

  const login = async (email, password) => {
    try {
      const { data } = await authService.login({ email, password });
      setUser(data.user);
      setToken(data.token || null);
      toast.success(`Welcome back, ${data.user.name}!`);
      navigate('/dashboard');
      return data;
    } catch (error) {
      throw error;
    }
  };

  const register = async (userData) => {
    try {
      const { data } = await authService.register(userData);
      setUser(data.user);
      setToken(data.token || null);
      
      if (userData.role === 'teacher') {
        toast.success('Account created! Your teacher status is pending verification.');
      } else {
        toast.success('Account created successfully!');
      }
      
      navigate('/dashboard');
      return data;
    } catch (error) {
      throw error;
    }
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setUser(null);
      setToken(null);
      toast.success('Logged out successfully');
      navigate('/');
    }
  };

  const getVerificationStatus = () => {
    if (!user || !user.verification) {
      return null;
    }
    return user.verification.status || null;
  };

  const value = {
    user,
    token,
    loading,
    isAuthenticated: !!user,
    isStudent: user?.role === 'student',
    isTeacher: user?.role === 'teacher',
    isAdmin: user?.role === 'admin',
    isVerifiedTeacher: user?.role === 'teacher' && getVerificationStatus() === 'approved',
    isPendingTeacher: user?.role === 'teacher' && getVerificationStatus() === 'pending',
    login,
    register,
    logout,
    refreshUser: fetchUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};