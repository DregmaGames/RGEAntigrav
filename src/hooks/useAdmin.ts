import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';

/**
 * Custom hook to determine if the current user has admin privileges
 * This hook acts as a centralized place to check admin status
 */
export function useAdmin() {
  const { user, isAdmin } = useAuth();
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    // Once auth has been checked, we can stop loading
    setLoading(false);
  }, [user, isAdmin]);

  return {
    isAdmin,
    loading
  };
}