import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { Plus, Edit, Trash2, GraduationCap } from "lucide-react";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { fetchDepartments, fetchSubjects, createSubject, updateSubject, deleteSubject } from "@/services/dataService";

const Subjects = () => {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ name: "", department: "" });
  const [editing, setEditing] = useState<string | null>(null);

  const { data: subjects = [], isLoading } = useQuery({
    queryKey: ["subjects"],
    queryFn: fetchSubjects,
  });

  const { data: departments = [] } = useQuery({
    queryKey: ["departments"],
    queryFn: fetchDepartments,
  });

  const mutationCreate = useMutation({
    mutationFn: createSubject,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["subjects"] });
      setForm({ name: "", department: "" });
      toast.success("Subject created");
    },
    onError: () => toast.error("Failed to create subject"),
  });

  const mutationUpdate = useMutation({
    mutationFn: ({ id, data }: any) => updateSubject(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["subjects"] });
      setEditing(null);
      toast.success("Subject updated");
    },
    onError: () => toast.error("Failed to update subject"),
  });

  const mutationDelete = useMutation({
    mutationFn: deleteSubject,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["subjects"] });
      toast.success("Subject deleted");
    },
    onError: () => toast.error("Failed to delete subject"),
  });

  const handleSave = () => {
    if (!form.name || !form.department) return;
    if (editing) {
      mutationUpdate.mutate({ id: editing, data: form });
    } else {
      mutationCreate.mutate(form);
    }
  };

  const handleEdit = (subject: any) => {
    setEditing(subject.id);
    setForm({ name: subject.name, department: subject.department });
  };

  const handleCancel = () => {
    setEditing(null);
    setForm({ name: "", department: "" });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-semibold">Subjects List</h2>
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center w-full sm:w-auto">
          <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
            <Input
              placeholder="Subject Name"
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              className="w-full sm:w-[200px]"
            />
            <Select
              value={form.department}
              onValueChange={value => setForm(f => ({ ...f, department: value }))}>
              <SelectTrigger className="w-full sm:w-[200px]">
                <SelectValue placeholder="Select Department" />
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
          <div className="flex gap-2 w-full sm:w-auto">
            <Button onClick={handleSave} className="flex-1 sm:flex-initial" 
              disabled={mutationCreate.isPending || mutationUpdate.isPending}>
              {editing ? (
                <>
                  <Edit className="mr-2 h-4 w-4" />
                  Update
                </>
              ) : (
                <>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Subject
                </>
              )}
            </Button>
            {editing && <Button variant="secondary" onClick={handleCancel}>Cancel</Button>}
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center p-8">Loading subjects…</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {subjects.map((subject: any) => (
            <Card key={subject.id} className="p-6">
              <div className="flex justify-between items-start">
                <div>
                  <div className="flex items-center gap-2">
                    <GraduationCap className="h-4 w-4 text-muted-foreground" />
                    <h3 className="text-lg font-semibold">{subject.name}</h3>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">{subject.department}</p>
                </div>
                <div className="flex gap-2">
                  <Button size="icon" variant="ghost" onClick={() => handleEdit(subject)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button size="icon" variant="ghost" onClick={() => mutationDelete.mutate(subject.id)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default Subjects;
