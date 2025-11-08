import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { Plus, Edit, Trash2, Building2 } from "lucide-react";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { fetchSalles, createSalle, updateSalle, deleteSalle } from "@/services/dataService";

const roomTypes = ["Amphitheater", "Classroom", "Lab", "Conference"];

const Salles = () => {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ name: "", type: "", capacity: "" });
  const [editing, setEditing] = useState<string | null>(null);

  const { data: salles = [], isLoading } = useQuery({
    queryKey: ["salles"],
    queryFn: fetchSalles,
  });

  const mutationCreate = useMutation({
    mutationFn: createSalle,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["salles"] });
      setForm({ name: "", type: "", capacity: "" });
      toast.success("Salle created");
    },
    onError: () => toast.error("Failed to create salle"),
  });

  const mutationUpdate = useMutation({
    mutationFn: ({ id, data }: any) => updateSalle(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["salles"] });
      setEditing(null);
      toast.success("Salle updated");
    },
    onError: () => toast.error("Failed to update salle"),
  });

  const mutationDelete = useMutation({
    mutationFn: deleteSalle,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["salles"] });
      toast.success("Salle deleted");
    },
    onError: () => toast.error("Failed to delete salle"),
  });

  const handleSave = () => {
    if (!form.name || !form.type) return;
    if (editing) {
      mutationUpdate.mutate({ id: editing, data: { ...form, capacity: Number(form.capacity) || null } });
    } else {
      mutationCreate.mutate({ ...form, capacity: Number(form.capacity) || null });
    }
  };

  const handleEdit = (salle: any) => {
    setEditing(salle.id);
    setForm({ 
      name: salle.name, 
      type: salle.type, 
      capacity: salle.capacity ? String(salle.capacity) : "" 
    });
  };

  const handleCancel = () => {
    setEditing(null);
    setForm({ name: "", type: "", capacity: "" });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-semibold">Rooms List</h2>
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center w-full sm:w-auto">
          <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
            <Input
              placeholder="Room Name"
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              className="w-full sm:w-[200px]"
            />
            <Select
              value={form.type}
              onValueChange={value => setForm(f => ({ ...f, type: value }))}>
              <SelectTrigger className="w-full sm:w-[200px]">
                <SelectValue placeholder="Select Type" />
              </SelectTrigger>
              <SelectContent>
                {roomTypes.map(type => (
                  <SelectItem key={type} value={type}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Input
              placeholder="Capacity"
              type="number"
              value={form.capacity}
              onChange={e => setForm(f => ({ ...f, capacity: e.target.value }))}
              className="w-full sm:w-[120px]"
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
                  Add Room
                </>
              )}
            </Button>
            {editing && <Button variant="secondary" onClick={handleCancel}>Cancel</Button>}
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center p-8">Loading rooms…</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {salles.map((salle: any) => (
            <Card key={salle.id} className="p-6">
              <div className="flex justify-between items-start">
                <div>
                  <div className="flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-muted-foreground" />
                    <h3 className="text-lg font-semibold">{salle.name}</h3>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">
                    {salle.type}
                    {salle.capacity && ` • ${salle.capacity} seats`}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button size="icon" variant="ghost" onClick={() => handleEdit(salle)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button size="icon" variant="ghost" onClick={() => mutationDelete.mutate(salle.id)}>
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

export default Salles;
