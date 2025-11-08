import Layout from "@/components/layout/Layout";
import TeacherSchedule from "@/components/teacher/TeacherSchedule";
import SupplementHours from "@/components/teacher/SupplementHours";
import { useAuth } from "@/context/AuthContext";
import { getTeacherById } from "@/services/dataService";
import { useQuery } from "@tanstack/react-query";

const TeacherDashboard = () => {
  const { user } = useAuth();
  
  const { data: teacher } = useQuery({
    queryKey: ['teacherProfile', user?.id],
    queryFn: () => user ? getTeacherById(user.id) : null,
    enabled: !!user
  });
  
  return (
    <Layout>
      <div className="container py-6 space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My Dashboard</h1>
          <p className="text-muted-foreground mt-2">
            Welcome {teacher?.name || user?.name}, view your teaching schedule and hours
          </p>
        </div>
        
        <SupplementHours />
        
        <TeacherSchedule />
      </div>
    </Layout>
  );
};

export default TeacherDashboard;
