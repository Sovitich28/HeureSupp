import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { fetchTeachers, updateDefaultObligatoryHours, updateTeacherHours } from "@/services/dataService";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

const TeacherSettings = () => {
  const [obligatoryHours, setObligatoryHours] = useState(16); // Default value
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  
  // Fetch teachers
  const { data: teachers = [], isLoading } = useQuery({
    queryKey: ['teachers'],
    queryFn: fetchTeachers
  });
  
  // Update default obligatory hours
  const updateDefaultHoursMutation = useMutation({
    mutationFn: updateDefaultObligatoryHours,
    onSuccess: () => {
      toast.success(`Updated obligatory hours to ${obligatoryHours} for all teachers`);
      queryClient.invalidateQueries({ queryKey: ['teachers'] });
    },
    onError: (error) => {
      toast.error("Failed to update obligatory hours");
      console.error(error);
    }
  });
  
  // Update individual teacher hours
  const updateTeacherHoursMutation = useMutation({
    mutationFn: ({ teacherId, hours }: { teacherId: string, hours: number }) => 
      updateTeacherHours(teacherId, hours),
    onSuccess: () => {
      toast.success("Updated teacher hours");
      queryClient.invalidateQueries({ queryKey: ['teachers'] });
    },
    onError: (error) => {
      toast.error("Failed to update teacher hours");
      console.error(error);
    }
  });

  const handleObligatoryHoursChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value);
    if (!isNaN(value) && value > 0) {
      setObligatoryHours(value);
    }
  };

  const updateObligatoryHoursForAll = () => {
    updateDefaultHoursMutation.mutate(obligatoryHours);
  };

  const handleTeacherHoursChange = (teacherId: string, hours: number) => {
    if (isNaN(hours) || hours < 0) return;
    updateTeacherHoursMutation.mutate({ teacherId, hours });
  };

  const getSupplementHours = (totalHours: number, obligatoryHours: number) => {
    const diff = totalHours - obligatoryHours;
    return diff > 0 ? diff : 0;
  };

  const navigateToTeacherProfile = (teacherId: string) => {
    navigate(`/profile?id=${teacherId}`);
  };

  if (isLoading) {
    return <div className="flex justify-center p-8">Loading teacher data...</div>;
  }

  return (
    <div className="space-y-8 animate-fade-in">
      <Card className="glass-card">
        <CardHeader>
          <CardTitle>System Settings</CardTitle>
          <CardDescription>
            Configure the default obligatory hours for all teachers
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-2 w-full sm:w-auto">
              <Label htmlFor="obligatory-hours">Default Obligatory Hours</Label>
              <Input
                id="obligatory-hours"
                type="number"
                value={obligatoryHours}
                onChange={handleObligatoryHoursChange}
                min={1}
                className="w-full sm:w-[200px]"
              />
              <p className="text-sm text-muted-foreground">
                This is the number of hours that all teachers must teach per week
              </p>
            </div>
            <Button 
              onClick={updateObligatoryHoursForAll}
              disabled={updateDefaultHoursMutation.isPending}
              className="shrink-0"
            >
              {updateDefaultHoursMutation.isPending ? "Updating..." : "Update All Teachers"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="glass-card">
        <CardHeader>
          <CardTitle>Teacher Hours Overview</CardTitle>
          <CardDescription>
            Manage individual teacher obligatory hours
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[150px]">Teacher</TableHead>
                  <TableHead className="min-w-[120px]">Department</TableHead>
                  <TableHead className="text-right min-w-[100px]">Scheduled</TableHead>
                  <TableHead className="text-right min-w-[100px]">Obligatory</TableHead>
                  <TableHead className="text-right min-w-[100px]">Supplement</TableHead>
                  <TableHead className="text-right min-w-[120px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {teachers.length > 0 ? (
                  teachers.map((teacher) => (
                    <TableRow key={teacher.id}>
                      <TableCell className="font-medium">{teacher.name}</TableCell>
                      <TableCell>{teacher.department}</TableCell>
                      <TableCell className="text-right">{teacher.totalScheduledHours}</TableCell>
                      <TableCell className="min-w-[120px]">
                        <div className="flex items-center justify-end gap-2">
                          <Input
                            type="number"
                            value={teacher.obligatoryHours}
                            onChange={(e) => handleTeacherHoursChange(teacher.id, parseInt(e.target.value))}
                            className="w-20"
                            min={1}
                          />
                          <span className="text-muted-foreground text-sm">hrs</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        {getSupplementHours(teacher.totalScheduledHours, teacher.obligatoryHours)}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => navigateToTeacherProfile(teacher.id)}
                        >
                          View Schedule
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-6 text-muted-foreground">
                      No teachers found. Create teachers via the dashboard.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default TeacherSettings;
