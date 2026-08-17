import React, { createContext, useState, useEffect, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api, { authAPI } from '../services/api';

const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStoredUser();
  }, []);

  const loadStoredUser = async () => {
    try {
      const storedUser = await AsyncStorage.getItem('ORADY_user');
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch (e) {
      console.error('Failed to load user from storage', e);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Login — accepts email (or phone) + password + optional user type.
   * Aligns with the web app's POST /api/auth/login endpoint.
   */
  const login = async (email, password, requiredType = 'student') => {
    try {
      // Send both type and role to be safe with the backend
      const payload = { email, password, type: requiredType, role: requiredType };
      
      // If partner, use the specific partner login endpoint just like the web app
      const response = requiredType === 'partner' 
        ? await api.post('/partners/login', { email, password })
        : await authAPI.login(payload);
        
      const data = response.data;

      const userObj = requiredType === 'partner' ? data.partner : data.user;

      if (response.status === 200 && userObj) {
        
        // Strict Role Enforcement for non-partners (like web app)
        if (requiredType !== 'partner') {
            const userType = (userObj.type || userObj.user_type || '').toLowerCase();
            const expectedType = requiredType.toLowerCase();
            
            if (!userType) {
                return { success: false, message: 'Login successful but user type is undefined. Please support.' };
            }
            
            if (userType !== expectedType) {
                return { success: false, message: `Access denied. You are a "${userType}", but this login page is for "${expectedType}s".` };
            }
        }

        const userData = {
          ...userObj,
          // Normalise field names to match what profile screens expect
          name: userObj.name || userObj.full_name || userObj.business_name || '',
          email: userObj.email || email,
          phone: userObj.phone || userObj.phone_number || '',
          user_type: requiredType,
          avatar: userObj.avatar_url || userObj.avatar || null,
        };
        setUser(userData);
        await AsyncStorage.setItem('ORADY_user', JSON.stringify(userData));
        return { success: true, user: userData };
      }

      return { success: false, message: data?.message || data?.error || 'Login failed' };
    } catch (error) {
      const msg =
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        'Unable to connect. Please check your connection.';
      return { success: false, message: msg };
    }
  };

  /**
   * Register — sends name, email, password, user_type.
   * Aligns with the web app's POST /api/auth/register endpoint.
   */
  const register = async (formData) => {
    try {
      const response = await authAPI.register({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        user_type: formData.user_type || 'student',
      });

      const data = response.data;

      if (response.status === 200 || response.status === 201) {
        // If the response includes a user object, log them in automatically
        if (data && data.user) {
          const userData = {
            ...data.user,
            name: data.user.name || formData.name,
            email: data.user.email || formData.email,
            user_type: data.user.user_type || formData.user_type || 'student',
          };
          setUser(userData);
          await AsyncStorage.setItem('ORADY_user', JSON.stringify(userData));
          return { success: true, user: userData };
        }
        // Registration successful but no user returned (pending approval flow)
        return { success: true, pending: true };
      }

      return { success: false, message: data?.message || data?.error || 'Registration failed' };
    } catch (error) {
      const msg =
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        'Registration failed. Please try again.';
      return { success: false, message: msg };
    }
  };

  /**
   * Logout — clears local storage and resets user state.
   */
  const logout = async () => {
    try {
      await authAPI.logout();
    } catch {
      // Ignore network errors on logout
    }
    setUser(null);
    await AsyncStorage.removeItem('ORADY_user');
  };

  /**
   * Update local user data (e.g. after profile edit).
   */
  const updateUser = async (updatedFields) => {
    const updated = { ...user, ...updatedFields };
    setUser(updated);
    await AsyncStorage.setItem('ORADY_user', JSON.stringify(updated));
  };

  return (
    <AuthContext.Provider value={{ user, setUser, loading, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
export default AuthContext;
