import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { Navigate, useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import Layout from "@/components/layout/Layout";
import LoginForm from "@/components/auth/LoginForm";

const Auth = () => {
  const { isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();
  const [redirected, setRedirected] = useState(false);
  
  // Only redirect once when authenticated
  useEffect(() => {
    if (isAuthenticated && !isLoading && !redirected) {
      setRedirected(true);
      navigate("/dashboard", { replace: true });
    }
  }, [isAuthenticated, isLoading, navigate, redirected]);
  
  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <Layout>
        <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50 p-4">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2 text-primary" />
            <p>Loading...</p>
          </div>
        </div>
      </Layout>
    );
  }
  
  // Don't use automatic redirects, let the useEffect handle it
  return (
    <Layout>
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50 px-4 py-8 md:p-4">
        <div className="w-full max-w-md">
          <LoginForm />
        </div>
      </div>
    </Layout>
  );
};

export default Auth;
