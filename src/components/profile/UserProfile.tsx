import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { getTeacherById } from "@/services/dataService";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Label } from "@/components/ui/label";
import { Calendar, GraduationCap, User, BookOpen, List, Settings, CheckCircle, Clock } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

interface UserProfileProps {
  teacherId?: string | null;
}

const UserProfile = ({ teacherId }: UserProfileProps) => {
  const { user, isController } = useAuth();
  
  // Fetch teacher data if viewing a specific teacher or if the user is a teacher
  const { data: displayedTeacher, isLoading } = useQuery({
    queryKey: ['teacherProfile', teacherId || user?.id],
    queryFn: () => {
      if (teacherId && isController) {
        return getTeacherById(teacherId);
      } else if (!isController && user) {
        return getTeacherById(user.id);
      }
      return Promise.resolve(null);
    },
    enabled: !!(teacherId || (!isController && user))
  });

  if (isLoading) {
    return <div className="p-8 text-center">Loading profile data...</div>;
  }

  if (!user && !displayedTeacher) return null;

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  // When controller is viewing a teacher
  const viewingTeacher = teacherId && isController;
  
  // Determine which name and email to display
  const displayName = viewingTeacher ? displayedTeacher?.name : user?.name;
  const displayEmail = viewingTeacher ? displayedTeacher?.email : user?.email;
  const displayRole = viewingTeacher ? "Teacher" : (isController ? "Controller" : "Teacher");

  return (
    <div className="px-4 md:px-0">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
        <Card className="overflow-hidden">
          <CardHeader className="space-y-1 pb-4">
            <CardTitle>Profile Information</CardTitle>
            <CardDescription>
              View and manage your personal information
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6">
              <Avatar className="h-20 w-20">
                <AvatarFallback className="text-xl">
                  {getInitials(displayName || "")}
                </AvatarFallback>
              </Avatar>
              <div className="space-y-1.5">
                <h3 className="text-2xl font-semibold">
                  {displayName}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {displayEmail}
                </p>
              </div>
            </div>

            <Separator />

            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="font-medium">Account Type</Label>
                <p className="text-sm text-muted-foreground">
                  {displayRole}
                </p>
              </div>

              {displayedTeacher && (
                <div className="space-y-2">
                  <Label className="font-medium">Department</Label>
                  <p className="text-sm text-muted-foreground">
                    {displayedTeacher.department}
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="overflow-hidden">
          <CardHeader className="space-y-1 pb-4">
            {(!viewingTeacher && isController) ? (
              <>
                <CardTitle>System Information</CardTitle>
                <CardDescription>Access level and responsibilities</CardDescription>
              </>
            ) : (
              <>
                <CardTitle>Teaching Information</CardTitle>
                <CardDescription>Schedule and course details</CardDescription>
              </>
            )}
          </CardHeader>
          <CardContent>
            {(!viewingTeacher && isController) ? (
              <div className="space-y-6">
                <div className="space-y-3">
                  <Label className="font-medium flex items-center gap-2">
                    <Settings className="h-4 w-4" /> Access Level
                  </Label>
                  <div className="rounded-lg border p-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Role</span>
                        <span className="text-sm">Administrator</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Permissions</span>
                        <span className="text-sm">Full Access</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <Label className="font-medium flex items-center gap-2">
                    <Calendar className="h-4 w-4" /> Responsibilities
                  </Label>
                  <div className="rounded-lg border p-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Schedule Management</span>
                        <CheckCircle className="h-4 w-4 text-primary" />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Teacher Management</span>
                        <CheckCircle className="h-4 w-4 text-primary" />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">System Settings</span>
                        <CheckCircle className="h-4 w-4 text-primary" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : displayedTeacher ? (
              <div className="space-y-6">
                <div className="space-y-3">
                  <Label className="font-medium flex items-center gap-2">
                    <Clock className="h-4 w-4" /> Teaching Hours
                  </Label>
                  <div className="rounded-lg border p-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Obligatory Hours</span>
                        <span className="text-sm">{displayedTeacher.obligatoryHours} hrs/week</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Scheduled Hours</span>
                        <span className="text-sm">{displayedTeacher.totalScheduledHours} hrs/week</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Supplement Hours</span>
                        <span className={cn(
                          "text-sm font-medium",
                          displayedTeacher.totalScheduledHours > displayedTeacher.obligatoryHours
                            ? "text-blue-500"
                            : displayedTeacher.totalScheduledHours < displayedTeacher.obligatoryHours
                            ? "text-amber-500"
                            : "text-green-500"
                        )}>
                          {displayedTeacher.totalScheduledHours > displayedTeacher.obligatoryHours
                            ? `+${displayedTeacher.totalScheduledHours - displayedTeacher.obligatoryHours}`
                            : displayedTeacher.totalScheduledHours < displayedTeacher.obligatoryHours
                            ? `${displayedTeacher.totalScheduledHours - displayedTeacher.obligatoryHours}`
                            : "0"} hrs
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <Label className="font-medium flex items-center gap-2">
                    <GraduationCap className="h-4 w-4" /> Teaching Modules
                  </Label>
                  <div className="rounded-lg border p-4">
                    {displayedTeacher.subjects?.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {displayedTeacher.subjects.map((subject: string) => (
                          <div
                            key={subject}
                            className="rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary"
                          >
                            {subject}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground text-center py-2">
                        No modules assigned
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default UserProfile;
