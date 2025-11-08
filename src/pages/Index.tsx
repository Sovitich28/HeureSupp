import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import Layout from "@/components/layout/Layout";

const Index = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

  return (
    <Layout>
      <div className="relative -mt-8 min-h-[calc(100vh-4rem)] overflow-hidden bg-gradient-to-br from-blue-50 to-indigo-50">
        {/* Abstract Background Elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-[40%] -left-[20%] w-[70%] h-[70%] rounded-full bg-blue-100/60 blur-3xl" />
          <div className="absolute -bottom-[30%] -right-[20%] w-[60%] h-[60%] rounded-full bg-indigo-100/60 blur-3xl" />
        </div>

        <div className="container relative z-10 mx-auto px-4 py-8 md:py-20 flex flex-col items-center justify-center min-h-[calc(100vh-4rem)]">
          <div className="max-w-4xl mx-auto text-center">
            {/* Welcome Badge */}
            <div className="mb-8 animate-fade-in opacity-0" style={{ animationDelay: "0.2s", animationFillMode: "forwards" }}>
              <div className="inline-block py-2 px-4 bg-primary/10 rounded-full text-primary font-medium mb-6 shadow-sm">
                {isAuthenticated 
                  ? `Welcome back, ${user?.name}!` 
                  : "Welcome to HeurSupp"}
              </div>

              {/* Main Heading */}
              <h1 className="text-3xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-primary to-blue-700 bg-clip-text text-transparent leading-tight">
                Schedule Management Made Simple
              </h1>
              
              {/* Subheading */}
              <p className="text-base md:text-xl text-slate-700 mb-10 max-w-2xl mx-auto leading-relaxed px-4 md:px-0">
                An intelligent platform designed to streamline teacher scheduling, 
                optimize class assignments, and manage educational resources efficiently.
              </p>
            </div>

            {/* CTA Button */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in opacity-0" style={{ animationDelay: "0.4s", animationFillMode: "forwards" }}>
              {isAuthenticated ? (
                <Button 
                  onClick={() => navigate("/dashboard")} 
                  size="lg" 
                  className="w-full sm:w-auto gap-2 px-8 py-6 text-base rounded-xl shadow-lg hover:shadow-primary/20 transition-all"
                >
                  Go to Dashboard <ArrowRight size={18} />
                </Button>
              ) : (
                <Button 
                  onClick={() => navigate("/auth")} 
                  size="lg" 
                  className="w-full sm:w-auto gap-2 px-8 py-6 text-base rounded-xl shadow-lg hover:shadow-primary/20 transition-all"
                >
                  Get Started <ArrowRight size={18} />
                </Button>
              )}
            </div>

            {/* Feature Cards */}
            <div className="mt-16 md:mt-20 animate-fade-in opacity-0" style={{ animationDelay: "0.6s", animationFillMode: "forwards" }}>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 px-4 md:px-0">
                {[
                  {
                    title: "Teacher Management",
                    description: "Organize teacher profiles, schedules and workload distribution with ease."
                  },
                  {
                    title: "Subject Allocation",
                    description: "Intelligently assign subjects based on teacher specialization and availability."
                  },
                  {
                    title: "Schedule Optimization",
                    description: "Create conflict-free schedules that maximize teaching resources."
                  }
                ].map((feature, index) => (
                  <div 
                    key={index} 
                    className="glass-card p-6 md:p-8 rounded-xl transition-all hover:translate-y-[-4px] flex flex-col items-start"
                  >
                    <div className="bg-primary/10 p-3 rounded-full mb-4">
                      <Check className="h-5 w-5 text-primary" />
                    </div>
                    <h3 className="text-lg md:text-xl font-semibold mb-3 text-gray-800">{feature.title}</h3>
                    <p className="text-sm md:text-base text-gray-600">{feature.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Index;
