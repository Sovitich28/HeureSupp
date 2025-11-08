import Layout from "@/components/layout/Layout";
import TeacherSettings from "@/components/controller/TeacherSettings";

const Settings = () => {
  return (
    <Layout>
      <div className="container py-6 md:py-8 px-4 md:px-8 space-y-6 md:space-y-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">HeurSupp Settings</h1>
          <p className="text-muted-foreground mt-1">
            Manage system settings and teacher obligatory hours
          </p>
        </div>
        
        <TeacherSettings />
      </div>
    </Layout>
  );
};

export default Settings;
