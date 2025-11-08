import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { PlusCircle, Edit, Trash2, Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { AddTeacherDialog } from "./AddTeacherDialog";
import { fetchTeachers, updateTeacher, deleteTeacher, fetchDepartments, fetchSubjects } from "@/services/dataService";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { Form, FormField, FormItem, FormLabel, FormControl } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";

interface Teacher {
  id: string;
  name: string;
  email: string;
  department: string;
  obligatoryHours: number;
  subjects: string[];
  totalScheduledHours: number;
}

interface EditTeacherForm {
  name: string;
  email: string;
  department: string;
  obligatoryHours: number;
  subjects: string[];
}

const EditTeacherDialog = ({
  teacher,
  isOpen,
  onClose,
  onSubmit
}: {
  teacher: Teacher;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: EditTeacherForm) => void;
}) => {
  const form = useForm<EditTeacherForm>({
    defaultValues: {
      name: teacher.name,
      email: teacher.email,
      department: teacher.department,
      obligatoryHours: teacher.obligatoryHours,
      subjects: teacher.subjects
    }
  });

  const { data: departments = [] } = useQuery({
    queryKey: ["departments"],
    queryFn: fetchDepartments
  });

  const { data: allSubjects = [] } = useQuery({
    queryKey: ["subjects"],
    queryFn: fetchSubjects
  });

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Teacher Information</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input {...field} disabled />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input {...field} disabled />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="department"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Department</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select department" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {departments.map((dept: any) => (
                        <SelectItem key={dept.id} value={dept.name}>
                          {dept.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="obligatoryHours"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Obligatory Hours</FormLabel>
                  <FormControl>
                    <Input 
                      type="number" 
                      {...field} 
                      onChange={(e) => field.onChange(Number(e.target.value))}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="subjects"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Subjects</FormLabel>
                  <Select
                    onValueChange={(value) => {
                      const currentSubjects = field.value || [];
                      if (!currentSubjects.includes(value)) {
                        field.onChange([...currentSubjects, value]);
                      }
                    }}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Add subjects" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {allSubjects.map((subject: any) => (
                        <SelectItem key={subject.id} value={subject.name}>
                          {subject.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {field.value?.map((subject) => (
                      <div key={subject} className="flex items-center gap-1 bg-secondary p-1 rounded">
                        {subject}
                        <button
                          type="button"
                          onClick={() => {
                            field.onChange(field.value.filter((s) => s !== subject));
                          }}
                          className="text-sm text-destructive hover:text-destructive-foreground"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit">Save Changes</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export const TeacherList = () => {
  const [isAddTeacherOpen, setIsAddTeacherOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);
  const [deleteConfirmTeacher, setDeleteConfirmTeacher] = useState<Teacher | null>(null);
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const { data: teachers, isLoading } = useQuery({
    queryKey: ['teachers'],
    queryFn: fetchTeachers
  });

  const updateTeacherMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: EditTeacherForm }) => updateTeacher(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teachers'] });
      toast.success('Teacher updated successfully');
      setEditingTeacher(null);
    },
    onError: (error) => {
      toast.error('Failed to update teacher');
    }
  });

  const deleteTeacherMutation = useMutation({
    mutationFn: deleteTeacher,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teachers'] });
      toast.success('Teacher deleted successfully');
      setDeleteConfirmTeacher(null);
    },
    onError: (error: any) => {
      console.error('Error deleting teacher:', error);
      
      // Still invalidate the query to refresh the teacher list
      // This will refresh the UI even if only part of the deletion was successful
      queryClient.invalidateQueries({ queryKey: ['teachers'] });
      
      // Show a more descriptive error message
      let errorMsg = 'Failed to delete teacher';
      
      if (error.message) {
        errorMsg += `: ${error.message}`;
      }
      
      toast.error(errorMsg, {
        description: "The teacher might be partially deleted. Please refresh and check the list."
      });
      
      setDeleteConfirmTeacher(null);
    }
  });

  const navigateToTeacherProfile = (teacherId: string) => {
    navigate(`/profile?id=${teacherId}`);
  };

  const handleEditSubmit = (data: EditTeacherForm) => {
    if (editingTeacher) {
      updateTeacherMutation.mutate({
        id: editingTeacher.id,
        data
      });
    }
  };

  const handleDeleteClick = (teacher: Teacher) => {
    setDeleteConfirmTeacher(teacher);
  };

  const handleConfirmDelete = () => {
    if (deleteConfirmTeacher) {
      deleteTeacherMutation.mutate(deleteConfirmTeacher.id);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-6 h-6 animate-spin" />
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold">Teachers</h2>
        <Button onClick={() => setIsAddTeacherOpen(true)}>
          <PlusCircle className="w-4 h-4 mr-2" />
          Add Teacher
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {teachers?.map((teacher) => (
          <Card key={teacher.id} className="hover:bg-accent/5 transition-colors">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <h3 
                className="text-lg font-semibold hover:text-primary cursor-pointer"
                onClick={() => navigateToTeacherProfile(teacher.id)}
              >
                {teacher.name}
              </h3>
              <div className="flex space-x-2">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setEditingTeacher(teacher)}
                >
                  <Edit className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDeleteClick(teacher)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-sm text-muted-foreground">
                <p>{teacher.email}</p>
                <p>Department: {teacher.department}</p>
                <p>Hours: {teacher.totalScheduledHours}/{teacher.obligatoryHours}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Here's the fix - we're using isOpen and onOpenChange instead of open and onOpenChange */}
      <AddTeacherDialog 
        isOpen={isAddTeacherOpen} 
        onOpenChange={setIsAddTeacherOpen}
      />

      {editingTeacher && (
        <EditTeacherDialog
          teacher={editingTeacher}
          isOpen={true}
          onClose={() => setEditingTeacher(null)}
          onSubmit={handleEditSubmit}
        />
      )}
      
      <AlertDialog open={!!deleteConfirmTeacher} onOpenChange={(open) => !open && setDeleteConfirmTeacher(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the teacher
              {deleteConfirmTeacher && ` ${deleteConfirmTeacher.name}`} and remove their data from our servers.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
