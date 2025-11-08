import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getTeacherSchedule } from "@/services/dataService";
import { Clock, MapPin } from "lucide-react";

const TeacherSchedule = () => {
  const { user } = useAuth();
  
  const { data: scheduleData = [], isLoading } = useQuery({
    queryKey: ['teacherSchedule', user?.id],
    queryFn: () => user ? getTeacherSchedule(user.id) : Promise.resolve([]),
    enabled: !!user,
  });
  
  if (isLoading) {
    return <div className="p-4 text-center">Loading schedule...</div>;
  }
  
  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold">Weekly Schedule</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {days.map(day => {
          const slots = scheduleData.filter(slot => slot.day === day);
          return (
            <Card key={day} className={slots.length === 0 ? "opacity-60" : ""}>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">{day}</CardTitle>
              </CardHeader>
              <CardContent>
                {slots.length > 0 ? (
                  <div className="space-y-3">
                    {slots.map(slot => (
                      <div 
                        key={slot.id} 
                        className="p-3 rounded-md bg-primary/5 border border-primary/10 transition-all hover:bg-primary/10"
                      >
                        <div className="font-medium text-sm line-clamp-1">
                          {slot.moduleName || "Unknown Module"}
                        </div>
                        <div className="flex items-center text-xs text-muted-foreground mt-1">
                          <Clock className="h-3 w-3 mr-1 flex-shrink-0" />
                          {slot.startTime} - {slot.endTime}
                        </div>
                        <div className="flex items-center text-xs text-muted-foreground mt-1">
                          <MapPin className="h-3 w-3 mr-1 flex-shrink-0" />
                          <span className="truncate">{slot.location}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-6 text-center text-sm text-muted-foreground">
                    No classes scheduled
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  )
}

export default TeacherSchedule;
