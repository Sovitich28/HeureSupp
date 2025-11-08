import { useState, useEffect } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { Plus, Edit2, Trash2 } from "lucide-react";
import {
  fetchSchedules,
  fetchTeachers,
  fetchModules,
  createSchedule,
  updateSchedule,
  deleteSchedule,
  getTeacherById,
  fetchSalles
} from "@/services/dataService";

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const timeSlots = ["09:00-11:00", "11:00-13:00", "14:00-16:00", "16:00-18:00"];

const ScheduleTable = () => {
  // Data loaded from Supabase
  const [teachers, setTeachers] = useState<any[]>([]);
  const [modules, setModules] = useState<any[]>([]);
  const [slots, setSlots] = useState<any[]>([]);
  const [salles, setSalles] = useState<any[]>([]);

  // UI state
  const [selectedTeacher, setSelectedTeacher] = useState<string | null>(null);
  const [selectedDay, setSelectedDay] = useState<string>("all");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<any | null>(null);

  // Form states
  const [newSlot, setNewSlot] = useState({
    day: "Monday",
    timeSlot: "09:00-11:00",
    moduleId: "",
    salleId: "", // Changed from location to salleId
    teacherId: "",
  });
  const [editSlot, setEditSlot] = useState({
    day: "Monday",
    timeSlot: "09:00-11:00",
    moduleId: "",
    salleId: "", // Changed from location to salleId
    teacherId: "",
  });
  const [availableModules, setAvailableModules] = useState<any[]>([]);

  // Load data from Supabase on mount
  useEffect(() => {
    loadData();
  }, []);

  // Refetch schedules if selectedTeacher changes
  useEffect(() => {
    loadSchedules();
  }, [selectedTeacher]);

  async function loadData() {
    // Fetch teachers and modules once
    try {
      const [ts, ms] = await Promise.all([fetchTeachers(), fetchModules()]);
      setTeachers(ts);
      setModules(ms);
    } catch {
      toast.error("Failed to load teachers or modules");
    }
    // Schedules are fetched below
    loadSchedules();
  }

  async function loadSchedules() {
    try {
      const allSchedules = await fetchSchedules();
      let filteredSchedules = allSchedules;
      if (selectedTeacher) {
        filteredSchedules = filteredSchedules.filter(s => s.teacherId === selectedTeacher);
      }
      if (selectedDay !== "all") {
        filteredSchedules = filteredSchedules.filter(s => s.day === selectedDay);
      }
      setSlots(filteredSchedules);
    } catch {
      toast.error("Failed to load schedules");
    }
  }

  // Update available modules when newSlot.teacherId changes
  useEffect(() => {
    if (newSlot.teacherId) {
      const teacher = teachers.find(t => t.id === newSlot.teacherId);
      if (teacher) {
        setAvailableModules(
          modules.filter(m => teacher.subjects.includes(m.name))
        );
      } else {
        setAvailableModules([]);
      }
    } else {
      setAvailableModules([]);
    }
  }, [newSlot.teacherId, teachers, modules]);

  // Update available modules when editSlot.teacherId changes
  useEffect(() => {
    if (editSlot.teacherId) {
      const teacher = teachers.find(t => t.id === editSlot.teacherId);
      if (teacher) {
        setAvailableModules(
          modules.filter(m => teacher.subjects.includes(m.name))
        );
      } else {
        setAvailableModules([]);
      }
    } else {
      setAvailableModules([]);
    }
  }, [editSlot.teacherId, teachers, modules]);

  // Handlers for CRUD
  const handleAddSlot = async () => {
    const [startTime, endTime] = newSlot.timeSlot.split("-");
    if (!newSlot.teacherId || !newSlot.moduleId || !newSlot.salleId) {
      toast.error("Please select a teacher, module, and room");
      return;
    }
    try {
      const created = await createSchedule({
        day: newSlot.day,
        startTime,
        endTime,
        moduleId: newSlot.moduleId,
        teacherId: newSlot.teacherId,
        salleId: newSlot.salleId, // Changed from location to salleId
      });
      if (created) {
        toast.success("Schedule slot added");
        setIsDialogOpen(false);
        setNewSlot({
          day: "Monday",
          timeSlot: "09:00-11:00",
          moduleId: "",
          salleId: "", // Changed from location to salleId
          teacherId: "",
        });
        loadSchedules();
      } else throw new Error();
    } catch {
      toast.error("Failed to add schedule");
    }
  };

  const handleEditClick = (slot: any) => {
    setSelectedSlot(slot);
    setEditSlot({
      day: slot.day,
      timeSlot: `${slot.startTime}-${slot.endTime}`,
      moduleId: slot.moduleId,
      salleId: slot.salleId, // Changed from location to salleId
      teacherId: slot.teacherId,
    });
    setIsEditDialogOpen(true);
  };

  const handleDeleteClick = (slot: any) => {
    setSelectedSlot(slot);
    setIsDeleteDialogOpen(true);
  };

  const handleEditSlot = async () => {
    if (!selectedSlot) return;
    const [startTime, endTime] = editSlot.timeSlot.split("-");
    try {
      const ok = await updateSchedule(selectedSlot.id, {
        day: editSlot.day,
        startTime,
        endTime,
        moduleId: editSlot.moduleId,
        teacherId: editSlot.teacherId,
        salleId: editSlot.salleId, // Changed from location to salleId
      });
      if (ok) {
        toast.success("Schedule updated");
        setIsEditDialogOpen(false);
        setSelectedSlot(null);
        loadSchedules();
      } else throw new Error();
    } catch {
      toast.error("Failed to update schedule");
    }
  };

  const handleDeleteSlot = async () => {
    if (!selectedSlot) return;
    try {
      const ok = await deleteSchedule(selectedSlot.id);
      if (ok) {
        toast.success("Schedule deleted");
        setIsDeleteDialogOpen(false);
        setSelectedSlot(null);
        loadSchedules();
      } else throw new Error();
    } catch {
      toast.error("Failed to delete schedule");
    }
  };

  // Helpers
  const getModuleName = (moduleId: string) => {
    const module = modules.find((m) => m.id === moduleId);
    return module ? module.name : "Unknown Module";
  };

  const getTeacherName = (teacherId: string) => {
    const teacher = teachers.find((t) => t.id === teacherId);
    return teacher ? teacher.name : "Unknown";
  };

  // Fetch salles on mount
  useEffect(() => {
    fetchSalles()
      .then((data) => setSalles(data))
      .catch(() => toast.error("Failed to load rooms/salles"));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="w-full sm:w-auto">
          <Select
            value={selectedDay}
            onValueChange={(value) => {
              setSelectedDay(value);
              loadSchedules();
            }}
          >
            <SelectTrigger className="w-full sm:w-[180px]">
              <SelectValue placeholder="Filter by day" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Days</SelectItem>
              {days.map((day) => (
                <SelectItem key={day} value={day}>
                  {day}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="w-full sm:w-auto">
              <Plus className="mr-2 h-4 w-4" />
              Add Schedule
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Add Schedule Slot</DialogTitle>
              <DialogDescription>
                Create a new schedule slot for a teacher.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <label htmlFor="teacher" className="text-right">
                  Teacher
                </label>
                <Select
                  value={newSlot.teacherId}
                  onValueChange={(value) => setNewSlot({...newSlot, teacherId: value, moduleId: ""})}
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select teacher" />
                  </SelectTrigger>
                  <SelectContent>
                    {teachers.map((teacher) => (
                      <SelectItem key={teacher.id} value={teacher.id}>
                        {teacher.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <label htmlFor="day" className="text-right">
                  Day
                </label>
                <Select
                  value={newSlot.day}
                  onValueChange={(value) => setNewSlot({...newSlot, day: value})}
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select day" />
                  </SelectTrigger>
                  <SelectContent>
                    {days.map((day) => (
                      <SelectItem key={day} value={day}>
                        {day}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <label htmlFor="timeSlot" className="text-right">
                  Time
                </label>
                <Select
                  value={newSlot.timeSlot}
                  onValueChange={(value) => setNewSlot({...newSlot, timeSlot: value})}
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select time" />
                  </SelectTrigger>
                  <SelectContent>
                    {timeSlots.map((time) => (
                      <SelectItem key={time} value={time}>
                        {time}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <label htmlFor="module" className="text-right">
                  Module
                </label>
                <Select
                  value={newSlot.moduleId}
                  onValueChange={(value) => setNewSlot({...newSlot, moduleId: value})}
                  disabled={!newSlot.teacherId || availableModules.length === 0}
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder={!newSlot.teacherId 
                      ? "Select a teacher first" 
                      : availableModules.length === 0 
                        ? "No modules assigned to teacher" 
                        : "Select module"
                    } />
                  </SelectTrigger>
                  <SelectContent>
                    {availableModules.length > 0 ? (
                      availableModules.map((module) => (
                        <SelectItem key={module.id} value={module.id}>
                          {module.name}
                        </SelectItem>
                      ))
                    ) : (
                      <SelectItem value="none" disabled>
                        No modules available
                      </SelectItem>
                    )}
                  </SelectContent>
                </Select>
              </div>
              {/* ROOM: use salle select */}
              <div className="grid grid-cols-4 items-center gap-4">
                <label htmlFor="salleId" className="text-right">Room</label>
                <Select 
                  value={newSlot.salleId} 
                  onValueChange={value => setNewSlot({...newSlot, salleId: value})}
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select room" />
                  </SelectTrigger>
                  <SelectContent>
                    {salles.map((salle) => (
                      <SelectItem key={salle.id} value={salle.id}>
                        {salle.name} ({salle.type}{salle.capacity ? `, ${salle.capacity}p` : ""})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button 
                type="submit" 
                onClick={handleAddSlot}
                disabled={!newSlot.teacherId || !newSlot.moduleId || !newSlot.salleId}
              >
                Add Schedule
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="rounded-lg border shadow-sm">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[100px]">Day</TableHead>
                <TableHead className="min-w-[120px]">Time</TableHead>
                <TableHead className="min-w-[180px]">Module</TableHead>
                <TableHead className="min-w-[180px]">Teacher</TableHead>
                <TableHead className="min-w-[120px]">Location</TableHead>
                <TableHead className="w-[100px] text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {slots.length > 0 ? (
                slots.map((slot) => (
                  <TableRow key={slot.id}>
                    <TableCell className="font-medium">{slot.day}</TableCell>
                    <TableCell>
                      <span className="whitespace-nowrap">{slot.startTime} - {slot.endTime}</span>
                    </TableCell>
                    <TableCell className="truncate max-w-[180px]">
                      {getModuleName(slot.moduleId)}
                    </TableCell>
                    <TableCell className="truncate max-w-[180px]">
                      {getTeacherName(slot.teacherId)}
                    </TableCell>
                    <TableCell className="truncate max-w-[120px]">
                      {slot.salleName || 'N/A'}
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-2">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => handleEditClick(slot)}
                          className="hidden sm:inline-flex"
                        >
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => handleDeleteClick(slot)}
                          className="hidden sm:inline-flex text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                        <div className="sm:hidden">
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => handleEditClick(slot)}
                          >
                            Edit
                          </Button>
                        </div>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="text-center h-24 text-muted-foreground">
                    {selectedDay === 'all' 
                      ? "No schedule slots found" 
                      : `No schedule slots found for ${selectedDay}`}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* EDIT DIALOG */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Edit Schedule Slot</DialogTitle>
            <DialogDescription>
              Update the schedule slot details.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <label htmlFor="editTeacher" className="text-right">
                Teacher
              </label>
              <Select
                value={editSlot.teacherId}
                onValueChange={(value) => setEditSlot({...editSlot, teacherId: value, moduleId: ""})}
              >
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Select teacher" />
                </SelectTrigger>
                <SelectContent>
                  {teachers.map((teacher) => (
                    <SelectItem key={teacher.id} value={teacher.id}>
                      {teacher.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <label htmlFor="editDay" className="text-right">
                Day
              </label>
              <Select
                value={editSlot.day}
                onValueChange={(value) => setEditSlot({...editSlot, day: value})}
              >
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Select day" />
                </SelectTrigger>
                <SelectContent>
                  {days.map((day) => (
                    <SelectItem key={day} value={day}>
                      {day}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <label htmlFor="editTimeSlot" className="text-right">
                Time
              </label>
              <Select
                value={editSlot.timeSlot}
                onValueChange={(value) => setEditSlot({...editSlot, timeSlot: value})}
              >
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Select time" />
                </SelectTrigger>
                <SelectContent>
                  {timeSlots.map((time) => (
                    <SelectItem key={time} value={time}>
                      {time}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <label htmlFor="editModule" className="text-right">
                Module
              </label>
              <Select
                value={editSlot.moduleId}
                onValueChange={(value) => setEditSlot({...editSlot, moduleId: value})}
                disabled={!editSlot.teacherId || availableModules.length === 0}
              >
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder={
                    !editSlot.teacherId 
                      ? "Select a teacher first" 
                      : availableModules.length === 0 
                        ? "No modules assigned to teacher" 
                        : "Select module"
                  } />
                </SelectTrigger>
                <SelectContent>
                  {availableModules.length > 0 ? (
                    availableModules.map((module) => (
                      <SelectItem key={module.id} value={module.id}>
                        {module.name}
                      </SelectItem>
                    ))
                  ) : (
                    <SelectItem value="none" disabled>
                      No modules available
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>
            {/* ROOM: use salle select */}
            <div className="grid grid-cols-4 items-center gap-4">
              <label htmlFor="editSalleId" className="text-right">Room</label>
              <Select
                value={editSlot.salleId}
                onValueChange={value => setEditSlot({...editSlot, salleId: value})}
              >
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Select room" />
                </SelectTrigger>
                <SelectContent>
                  {salles.map((salle) => (
                    <SelectItem key={salle.id} value={salle.id}>
                      {salle.name} ({salle.type}{salle.capacity ? `, ${salle.capacity}p` : ""})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button 
              type="submit" 
              onClick={handleEditSlot}
              disabled={!editSlot.teacherId || !editSlot.moduleId || !editSlot.salleId}
            >
              Update Schedule
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the
              schedule slot.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteSlot} className="bg-destructive text-destructive-foreground">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default ScheduleTable;
