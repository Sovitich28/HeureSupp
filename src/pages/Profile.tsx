import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Layout from "@/components/layout/Layout";
import UserProfile from "@/components/profile/UserProfile";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Profile = () => {
  const { isController, user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const teacherId = searchParams.get("id");
  
  const handleGoBack = () => {
    navigate(-1);
  };
  
  return (
    <Layout>
      <div className="container py-8 md:py-10 space-y-8">
        {isController && teacherId ? (
          <>
            <div className="flex items-center gap-4 px-4 md:px-0">
              <Button variant="ghost" size="icon" onClick={handleGoBack}>
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <div>
                <h1 className="text-3xl font-bold tracking-tight">Teacher Profile</h1>
                <p className="text-muted-foreground mt-2">
                  View teacher information and schedule
                </p>
              </div>
            </div>
            
            <UserProfile teacherId={teacherId} />
          </>
        ) : (
          <>
            <div className="px-4 md:px-0">
              <h1 className="text-3xl font-bold tracking-tight">My Profile</h1>
              <p className="text-muted-foreground mt-2">
                {isController 
                  ? "View your system controller account information" 
                  : "View your teacher information and subjects you can teach"}
              </p>
            </div>
            
            <UserProfile />
          </>
        )}
      </div>
    </Layout>
  );
};

export default Profile;
