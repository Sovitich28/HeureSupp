import React, { useState, Dispatch, SetStateAction, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { createTeacher } from "@/services/dataService";
import { useQueryClient, useQuery } from "@tanstack/react-query";
import { fetchDepartments, fetchSubjects } from "@/services/dataService";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface AddTeacherDialogProps {
  isOpen: boolean;
  onOpenChange: Dispatch<SetStateAction<boolean>>;
}

export function AddTeacherDialog({ 
  isOpen, 
  onOpenChange 
}: AddTeacherDialogProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    department: "",
    obligatoryHours: 16,
    subjects: [] as string[],
  });
  const [newSubject, setNewSubject] = useState("");
  const queryClient = useQueryClient();

  const { data: departments = [] } = useQuery({
    queryKey: ["departments"],
    queryFn: fetchDepartments,
  });

  const { data: subjects = [] } = useQuery({
    queryKey: ["subjects"],
    queryFn: fetchSubjects,
  });

  // Filter subjects based on selected department
  const filteredSubjects = subjects.filter((subject: any) => 
    formData.department ? subject.department === formData.department : true
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await createTeacher({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        department: formData.department,
        obligatoryHours: formData.obligatoryHours,
        subjects: formData.subjects,
      });

      // Invalidate the teachers query to refresh the list
      queryClient.invalidateQueries({ queryKey: ["teachers"] });
      
      toast.success("Teacher account created successfully");
      onOpenChange(false);
      
      // Reset form
      setFormData({
        name: "",
        email: "",
        password: "",
        department: "",
        obligatoryHours: 16,
        subjects: [],
      });
    } catch (error: any) {
      console.error("Error creating teacher:", error);
      toast.error(error.message || "Failed to create teacher account");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveSubject = (subject: string) => {
    setFormData({
      ...formData,
      subjects: formData.subjects.filter(s => s !== subject)
    });
  };

  // Reset form when dialog is closed
  useEffect(() => {
    if (!isOpen) {
      setFormData({
        name: "",
        email: "",
        password: "",
        department: "",
        obligatoryHours: 16,
        subjects: [],
      });
      setNewSubject("");
    }
  }, [isOpen]);

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add New Teacher</DialogTitle>
          <DialogDescription>
            Create a new teacher account. The teacher will be able to login with these credentials.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="department">Department</Label>
              <Select
                value={formData.department}
                onValueChange={(value) => setFormData({ 
                  ...formData, 
                  department: value,
                  subjects: [] // Clear subjects when department changes
                })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a department" />
                </SelectTrigger>
                <SelectContent>
                  {departments.map((dep: any) => (
                    <SelectItem key={dep.id} value={dep.name}>
                      {dep.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="obligatoryHours">Obligatory Hours</Label>
              <Input
                id="obligatoryHours"
                type="number"
                min={0}
                value={formData.obligatoryHours}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  obligatoryHours: e.target.value === "" ? 0 : Number(e.target.value) 
                })}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label>Subjects</Label>
              <Select
                value={newSubject}
                onValueChange={(value) => {
                  setNewSubject(value);
                  if (value && !formData.subjects.includes(value)) {
                    setFormData({
                      ...formData,
                      subjects: [...formData.subjects, value]
                    });
                    setNewSubject("");
                  }
                }}
                disabled={!formData.department}
              >
                <SelectTrigger>
                  <SelectValue placeholder={
                    !formData.department 
                      ? "Select a department first" 
                      : filteredSubjects.length === 0 
                        ? "No subjects in this department"
                        : "Add a subject"
                  } />
                </SelectTrigger>
                <SelectContent>
                  {filteredSubjects
                    .filter((subject: any) => !formData.subjects.includes(subject.name))
                    .map((subject: any) => (
                      <SelectItem key={subject.id} value={subject.name}>
                        {subject.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
              
              {formData.subjects.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {formData.subjects.map((subject, index) => (
                    <div 
                      key={index} 
                      className="bg-secondary text-secondary-foreground px-2 py-1 rounded-md flex items-center gap-1"
                    >
                      <span>{subject}</span>
                      <button 
                        type="button" 
                        onClick={() => handleRemoveSubject(subject)}
                        className="text-muted-foreground hover:text-destructive"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Creating..." : "Create Teacher"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
