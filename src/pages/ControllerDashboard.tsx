import Layout from "@/components/layout/Layout";
import ScheduleTable from "@/components/controller/ScheduleTable";
import { TeacherList } from "@/components/controller/TeacherList";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Database, Folder, Building, Calendar, Users } from "lucide-react";
import Departments from "./Departments";
import Subjects from "./Subjects";
import Salles from "./Salles";
import { useSearchParams } from "react-router-dom";

const ControllerDashboard = () => {
  const [searchParams] = useSearchParams();
  const defaultTab = searchParams.get("tab") || "schedules";

  return (
    <Layout>
      <div className="container py-6 px-4 space-y-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground mt-2">
            Manage teaching schedules and monitor teacher hours
          </p>
        </div>

        <Tabs defaultValue={defaultTab} className="space-y-6">
          <div className="overflow-x-auto pb-2">
            <TabsList className="inline-flex min-w-full sm:min-w-[0px] w-auto">
              <TabsTrigger value="schedules" className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                <span className="hidden sm:inline">Schedules</span>
                <span className="sm:hidden">Sched</span>
              </TabsTrigger>
              <TabsTrigger value="teachers" className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                <span>Teachers</span>
              </TabsTrigger>
              <TabsTrigger value="departments" className="flex items-center gap-2">
                <Database className="h-4 w-4" />
                <span className="hidden sm:inline">Departments</span>
                <span className="sm:hidden">Dept</span>
              </TabsTrigger>
              <TabsTrigger value="subjects" className="flex items-center gap-2">
                <Folder className="h-4 w-4" />
                <span>Subjects</span>
              </TabsTrigger>
              <TabsTrigger value="rooms" className="flex items-center gap-2">
                <Building className="h-4 w-4" />
                <span>Rooms</span>
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="schedules" className="space-y-4">
            <ScheduleTable />
          </TabsContent>
          <TabsContent value="teachers" className="space-y-4">
            <TeacherList />
          </TabsContent>
          <TabsContent value="departments" className="space-y-4">
            <Departments />
          </TabsContent>
          <TabsContent value="subjects" className="space-y-4">
            <Subjects />
          </TabsContent>
          <TabsContent value="rooms" className="space-y-4">
            <Salles />
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
};

export default ControllerDashboard;
