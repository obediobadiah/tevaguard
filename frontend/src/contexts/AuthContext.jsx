import React, { createContext, useState, useEffect, useContext } from 'react';
import i18n from '../i18n';
import { authAPI } from '../utils/api';
import axios from 'axios';

// Create the auth context
const AuthContext = createContext();

// Custom hook to use the auth context
export const useAuth = () => {
  return useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  // Derived country state — set from user profile on login
  const [userCountry, setUserCountry] = useState(
    () => JSON.parse(localStorage.getItem('userCountry') || 'null')
  );

  // Check if user is logged in on initial load
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      fetchUserProfile();
    } else {
      setLoading(false);
    }
  }, []);

  // Sync i18next language with current user's preference
  useEffect(() => {
    if (currentUser?.preferred_language) {
      const langMap = { 'English': 'en', 'French': 'fr', 'en': 'en', 'fr': 'fr' };
      const lang = langMap[currentUser.preferred_language] || 'en';
      if (i18n.language !== lang) {
        i18n.changeLanguage(lang);
      }
    }
  }, [currentUser?.preferred_language]);

  // Fetch the user profile
  const fetchUserProfile = async () => {
    try {
      setLoading(true);
      const response = await authAPI.getProfile();
      const user = response.data;
      setCurrentUser(user);

      // Auto-set country from profile
      if (user.country_id) {
        const country = { id: user.country_id, name: user.country_name || '' };
        setUserCountry(country);
        localStorage.setItem('userCountry', JSON.stringify(country));
      } else {
        setUserCountry(null);
        localStorage.removeItem('userCountry');
      }
      setError(null);
    } catch (err) {
      console.error('Error fetching user profile:', err);
      localStorage.removeItem('token');
      localStorage.removeItem('userCountry');
      setError('Session expired. Please login again.');
    } finally {
      setLoading(false);
    }
  };

  // Login function
  const login = async (usernameOrEmail, password) => {
    try {
      setLoading(true);
      
      // Create form data for login using URLSearchParams
      const formData = new URLSearchParams();
      formData.append('username', usernameOrEmail); // Backend will handle both username and email
      formData.append('password', password);
      
      const response = await authAPI.login(formData);
      
      const { access_token } = response.data;
      localStorage.setItem('token', access_token);
      
      // Fetch user profile after successful login
      await fetchUserProfile();
      return { success: true };
    } catch (err) {
      console.error('Login error:', err);
      setError(err.response?.data?.detail || 'Failed to login. Please check your credentials.');
      return { 
        success: false, 
        error: err.response?.data?.detail || 'Failed to login'
      };
    } finally {
      setLoading(false);
    }
  };

  // Register function
  const register = async (userData) => {
    try {
      setLoading(true);
      const res = await authAPI.register(userData);
      return { success: true, data: res.data };
    } catch (err) {
      console.error('Registration error:', err);
      setError(err.response?.data?.detail || 'Failed to register. Please try again.');
      return { 
        success: false, 
        error: err.response?.data?.detail || 'Failed to register'
      };
    } finally {
      setLoading(false);
    }
  };

  // Logout function
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userCountry');
    setCurrentUser(null);
    setUserCountry(null);
  };

  // Switch the user's base country (persists to server + local state)
  const switchCountry = async (countryId, countryName) => {
    try {
      const response = await authAPI.updateBaseCountry({ country_id: countryId });
      const country = { id: countryId, name: countryName };
      setUserCountry(country);
      localStorage.setItem('userCountry', JSON.stringify(country));
      // Update the current user state to reflect new data from server (like mod count)
      setCurrentUser(response.data);
      return { success: true };
    } catch (err) {
      console.error('Switch country error:', err);
      return { success: false, error: err.response?.data?.detail || 'Failed to switch country' };
    }
  };

  // Update user profile
  const updateProfile = async (userData) => {
    try {
      const response = await authAPI.updateProfile(userData);
      setCurrentUser(response.data);
      return { success: true };
    } catch (err) {
      console.error('Update profile error:', err);
      let errorMsg = 'Failed to update profile. Please try again.';
      if (err.response?.data?.detail) {
        if (typeof err.response.data.detail === 'string') {
          errorMsg = err.response.data.detail;
        } else if (Array.isArray(err.response.data.detail)) {
          errorMsg = err.response.data.detail.map(d => `${d.loc[1]}: ${d.msg}`).join(', ');
        }
      }
      setError(errorMsg);
      return { 
        success: false, 
        error: errorMsg
      };
    }
  };

  // Auth context value
  const value = {
    currentUser,
    userCountry,
    loading,
    error,
    login,
    register,
    logout,
    updateProfile,
    switchCountry,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;