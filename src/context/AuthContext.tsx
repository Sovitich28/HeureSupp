import React, { createContext, useContext, useState, useEffect } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { User, Session } from '@supabase/supabase-js';

// Define user types
type UserRole = "controller" | "teacher";

interface UserProfile {
  id: string;
  name: string;
  role: UserRole;
  email: string;
}

interface AuthContextType {
  user: UserProfile | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, name: string, isController?: boolean) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  isController: boolean;
  refreshSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check for existing session on mount
  useEffect(() => {
    // Set up auth state listener FIRST
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, currentSession) => {
        setSession(currentSession);
        
        if (currentSession) {
          // We have a session, get user profile
          setTimeout(() => {
            fetchUserProfile(currentSession);
          }, 0);
        } else {
          setUser(null);
          setIsLoading(false);
        }
      }
    );

    // THEN check for existing session
    supabase.auth.getSession().then(({ data: { session: currentSession } }) => {
      setSession(currentSession);
      
      if (currentSession) {
        fetchUserProfile(currentSession);
      } else {
        setIsLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchUserProfile = async (currentSession: Session) => {
    try {
      // First check if user is a controller (admin)
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', currentSession.user.id)
        .single();
      
      if (profileError) {
        throw profileError;
      }
      
      if (profileData.role === 'controller') {
        setUser({
          id: currentSession.user.id,
          name: profileData.username || currentSession.user.email?.split('@')[0] || 'Controller',
          role: 'controller',
          email: currentSession.user.email || ''
        });
      } else {
        // Get teacher data
        const { data: teacherData, error: teacherError } = await supabase
          .from('teachers')
          .select('*')
          .eq('id', currentSession.user.id)
          .single();
        
        if (teacherError) {
          throw teacherError;
        }
        
        setUser({
          id: currentSession.user.id,
          name: teacherData.name,
          role: 'teacher',
          email: teacherData.email
        });
      }
    } catch (error) {
      console.error("Error fetching user profile:", error);
      // Still set user to basic info from auth
      setUser({
        id: currentSession.user.id,
        name: currentSession.user.email?.split('@')[0] || 'User',
        role: 'teacher',
        email: currentSession.user.email || ''
      });
    } finally {
      setIsLoading(false);
    }
  };

  const refreshSession = async () => {
    setIsLoading(true);
    const { data } = await supabase.auth.getSession();
    if (data.session) {
      await fetchUserProfile(data.session);
    }
    setIsLoading(false);
  };

  const login = async (email: string, password: string) => {
    setIsLoading(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) {
        throw error;
      }

      toast.success("Logged in successfully");
    } catch (error: any) {
      console.error("Login error:", error);
      toast.error(error.message || "Invalid credentials. Please try again.");
      setIsLoading(false);
    }
  };

  const signup = async (email: string, password: string, name: string, isController = false) => {
    setIsLoading(true);

    try {
      // Use email format to determine role
      const formattedEmail = isController ? 
        email.includes('controller') ? email : email.replace('@', '.controller@') :
        email;

      const { error } = await supabase.auth.signUp({
        email: formattedEmail,
        password,
        options: {
          data: {
            full_name: name
          }
        }
      });

      if (error) {
        throw error;
      }

      toast.success("Account created successfully");
    } catch (error: any) {
      console.error("Signup error:", error);
      toast.error(error.message || "Error creating account. Please try again.");
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      
      if (error) {
        throw error;
      }
      
      toast.info("You've been logged out successfully");
    } catch (error) {
      console.error("Logout error:", error);
      toast.error("An error occurred during logout.");
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        login,
        signup,
        logout,
        isAuthenticated: !!user,
        isController: user?.role === "controller",
        refreshSession
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
