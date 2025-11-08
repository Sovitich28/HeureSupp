import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { Plus, Edit, Trash2 } from "lucide-react";
import { fetchDepartments, createDepartment, updateDepartment, deleteDepartment } from "@/services/dataService";

const Departments = () => {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", description: "" });

  const { data: departments = [], isLoading } = useQuery({
    queryKey: ["departments"],
    queryFn: fetchDepartments,
  });

  const mutationCreate = useMutation({
    mutationFn: createDepartment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["departments"] });
      setForm({ name: "", description: "" });
      toast.success("Department created");
    },
    onError: () => toast.error("Failed to create department"),
  });

  const mutationUpdate = useMutation({
    mutationFn: ({ id, data }: any) => updateDepartment(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["departments"] });
      setEditing(null);
      toast.success("Department updated");
    },
    onError: () => toast.error("Failed to update department"),
  });

  const mutationDelete = useMutation({
    mutationFn: deleteDepartment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["departments"] });
      toast.success("Department deleted");
    },
    onError: () => toast.error("Failed to delete department"),
  });

  const handleSave = () => {
    if (!form.name) return;
    if (editing) {
      mutationUpdate.mutate({ id: editing, data: form });
    } else {
      mutationCreate.mutate(form);
    }
  };

  const handleEdit = (dep: any) => {
    setEditing(dep.id);
    setForm({ name: dep.name, description: dep.description || "" });
  };

  const handleCancel = () => {
    setEditing(null);
    setForm({ name: "", description: "" });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-semibold">Departments List</h2>
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center w-full sm:w-auto">
          <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
            <Input
              placeholder="Department Name"
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              className="w-full sm:w-[200px]"
            />
            <Input
              placeholder="Description"
              value={form.description || ""}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              className="w-full sm:w-[200px]"
            />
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
                  Add Department
                </>
              )}
            </Button>
            {editing && <Button variant="secondary" onClick={handleCancel}>Cancel</Button>}
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center p-8">Loading departments…</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {departments.map((dep: any) => (
            <Card key={dep.id} className="p-6">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-semibold">{dep.name}</h3>
                  {dep.description && (
                    <p className="text-sm text-muted-foreground mt-1">{dep.description}</p>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button size="icon" variant="ghost" onClick={() => handleEdit(dep)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button size="icon" variant="ghost" onClick={() => mutationDelete.mutate(dep.id)}>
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

export default Departments;
