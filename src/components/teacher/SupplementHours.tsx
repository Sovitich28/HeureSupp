
import { useAuth } from "@/context/AuthContext";
import { getTeacherById } from "@/services/dataService";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CirclePlusIcon, CircleMinusIcon, ClockIcon } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

const SupplementHours = () => {
  const { user } = useAuth();
  
  const { data: teacher, isLoading } = useQuery({
    queryKey: ['teacherProfile', user?.id],
    queryFn: () => user ? getTeacherById(user.id) : Promise.resolve(null),
    enabled: !!user,
  });
  
  if (isLoading) {
    return <div className="p-4 text-center">Loading hours data...</div>;
  }
  
  if (!user || !teacher) return null;
  
  const totalScheduledHours = teacher.totalScheduledHours;
  const obligatoryHours = teacher.obligatoryHours;
  const supplementHours = Math.max(0, totalScheduledHours - obligatoryHours);
  const missingHours = totalScheduledHours < obligatoryHours ? obligatoryHours - totalScheduledHours : 0;
  
  // Calculate percentage of obligatory hours fulfilled
  const fulfillmentPercentage = Math.min(100, Math.round((totalScheduledHours / obligatoryHours) * 100));
  
  return (
    <div className="space-y-6">
      <div className="grid gap-6 grid-cols-1 md:grid-cols-3">
        <Card className="glass-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Obligatory Hours</CardTitle>
            <CardDescription>Required teaching hours</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-center py-4">
              <div className="text-4xl font-bold flex items-center">
                <ClockIcon className="mr-2 h-8 w-8 text-muted-foreground" />
                {obligatoryHours}
                <span className="text-base font-normal text-muted-foreground ml-1">hrs</span>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="glass-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Scheduled Hours</CardTitle>
            <CardDescription>Your current teaching load</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-center py-4">
              <div className="text-4xl font-bold flex items-center">
                <ClockIcon className="mr-2 h-8 w-8 text-muted-foreground" />
                {totalScheduledHours}
                <span className="text-base font-normal text-muted-foreground ml-1">hrs</span>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className={`glass-card ${supplementHours > 0 ? 'bg-blue-50/50' : missingHours > 0 ? 'bg-amber-50/50' : 'bg-green-50/50'}`}>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">
              {supplementHours > 0 
                ? "Supplement Hours" 
                : missingHours > 0 
                  ? "Missing Hours"
                  : "Hours Balance"}
            </CardTitle>
            <CardDescription>
              {supplementHours > 0 
                ? "Additional teaching hours" 
                : missingHours > 0 
                  ? "Hours needed to meet minimum"
                  : "Perfect balance"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-center py-4">
              <div className="text-4xl font-bold flex items-center">
                {supplementHours > 0 ? (
                  <CirclePlusIcon className="mr-2 h-8 w-8 text-blue-500" />
                ) : missingHours > 0 ? (
                  <CircleMinusIcon className="mr-2 h-8 w-8 text-amber-500" />
                ) : (
                  <CirclePlusIcon className="mr-2 h-8 w-8 text-green-500" />
                )}
                {supplementHours > 0 
                  ? supplementHours 
                  : missingHours > 0 
                    ? missingHours
                    : 0}
                <span className="text-base font-normal text-muted-foreground ml-1">hrs</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      
      <Card className="glass-card">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg">Hours Fulfillment</CardTitle>
          <CardDescription>Progress towards your obligatory hours</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div 
                className={`h-full rounded-full ${
                  fulfillmentPercentage >= 100 
                    ? 'bg-green-500' 
                    : fulfillmentPercentage >= 80 
                      ? 'bg-blue-500' 
                      : 'bg-amber-500'
                }`}
                style={{ width: `${fulfillmentPercentage}%` }}
              />
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">
                {totalScheduledHours} hrs completed
              </span>
              <span className="font-medium">
                {fulfillmentPercentage}% of required hours
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SupplementHours;
