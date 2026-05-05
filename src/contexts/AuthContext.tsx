import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  isAdmin: boolean;
  admin: boolean; // Added simplified admin flag for all authenticated users
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [admin, setAdmin] = useState(false); // New state for simplified permissions

  useEffect(() => {
    // Check current session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      
      // If we have a user, check if they're an admin
      if (session?.user) {
        checkIfAdmin(session.user);
        
        // Set admin to true for all authenticated users
        setAdmin(true);
      }
      
      setLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        
        // If we have a user, check if they're an admin
        if (session?.user) {
          checkIfAdmin(session.user);
          
          // Set admin to true for all authenticated users
          setAdmin(true);
        } else {
          setIsAdmin(false);
          setAdmin(false);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  // Function to check if a user is an admin using Supabase auth metadata
  const checkIfAdmin = async (user: User) => {
    try {
      // Using app_metadata.is_admin to determine admin status
      // This would typically be set via Supabase dashboard or auth hooks
      const isUserAdmin = user.app_metadata?.is_admin === true;
      
      if (isUserAdmin) {
        setIsAdmin(true);
        return;
      }
      
      // Fallback: check if user's email matches predefined admin email
      // This is a temporary solution until proper metadata is set
      const adminEmails = ['admin@riosglobalexperts.com', 'contacto@riosglobalexperts.com', 'javier@riosglobalexperts.com'];
      if (user.email && adminEmails.includes(user.email.toLowerCase())) {
        setIsAdmin(true);
        return;
      }
      
      setIsAdmin(false);
    } catch (error) {
      console.error('Error checking admin status:', error);
      setIsAdmin(false);
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        return { error };
      }

      // After successful login, check if user is admin
      if (data.user) {
        await checkIfAdmin(data.user);
        
        // Set admin to true for all authenticated users
        setAdmin(true);
      }

      return { error: null };
    } catch (error) {
      return { error: error as Error };
    }
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    setIsAdmin(false);
    setAdmin(false);
  };

  return (
    <AuthContext.Provider value={{ user, session, loading, isAdmin, admin, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}