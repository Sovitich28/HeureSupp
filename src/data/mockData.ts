// Teacher types
export interface Teacher {
  id: string;
  name: string;
  email: string;
  department: string;
  obligatoryHours: number;
  totalScheduledHours: number;
  subjects: string[]; // Add subjects array
}

// Module types
export interface Module {
  id: string;
  name: string;
  hoursPerWeek: number;
  department: string;
}

// Schedule types
export interface ScheduleSlot {
  id: string;
  day: "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday";
  startTime: string;
  endTime: string;
  moduleId: string;
  teacherId: string;
  location: string;
}

// Mock data
export const teachers: Teacher[] = [
  {
    id: "t1",
    name: "John Smith",
    email: "teacher1@example.com",
    department: "Computer Science",
    obligatoryHours: 16,
    totalScheduledHours: 18,
    subjects: ["Introduction to Programming", "Data Structures", "Algorithms", "Web Development"]
  },
  {
    id: "t2",
    name: "Jane Doe",
    email: "teacher2@example.com",
    department: "Mathematics",
    obligatoryHours: 16,
    totalScheduledHours: 14,
    subjects: ["Calculus I", "Linear Algebra", "Discrete Mathematics", "Statistics"]
  },
  {
    id: "t3",
    name: "Robert Johnson",
    email: "teacher3@example.com",
    department: "Physics",
    obligatoryHours: 16,
    totalScheduledHours: 19,
    subjects: ["Mechanics", "Quantum Physics", "Thermodynamics", "Electromagnetism"]
  },
  {
    id: "t4",
    name: "Maria Garcia",
    email: "maria@example.com",
    department: "Chemistry",
    obligatoryHours: 16,
    totalScheduledHours: 16,
    subjects: ["Organic Chemistry", "Inorganic Chemistry", "Biochemistry", "Analytical Chemistry"]
  },
  {
    id: "t5",
    name: "David Lee",
    email: "david@example.com",
    department: "Biology",
    obligatoryHours: 16,
    totalScheduledHours: 17,
    subjects: ["Cell Biology", "Genetics", "Ecology", "Microbiology"]
  }
];

export const modules: Module[] = [
  {
    id: "m1",
    name: "Introduction to Programming",
    hoursPerWeek: 4,
    department: "Computer Science"
  },
  {
    id: "m2",
    name: "Data Structures",
    hoursPerWeek: 3,
    department: "Computer Science"
  },
  {
    id: "m3",
    name: "Calculus I",
    hoursPerWeek: 4,
    department: "Mathematics"
  },
  {
    id: "m4",
    name: "Linear Algebra",
    hoursPerWeek: 3,
    department: "Mathematics"
  },
  {
    id: "m5",
    name: "Mechanics",
    hoursPerWeek: 4,
    department: "Physics"
  },
  {
    id: "m6",
    name: "Quantum Physics",
    hoursPerWeek: 3,
    department: "Physics"
  },
  {
    id: "m7",
    name: "Organic Chemistry",
    hoursPerWeek: 4,
    department: "Chemistry"
  },
  {
    id: "m8",
    name: "Cell Biology",
    hoursPerWeek: 3,
    department: "Biology"
  }
];

export const scheduleSlots: ScheduleSlot[] = [
  {
    id: "s1",
    day: "Monday",
    startTime: "09:00",
    endTime: "11:00",
    moduleId: "m1",
    teacherId: "t1",
    location: "Room 101"
  },
  {
    id: "s2",
    day: "Monday",
    startTime: "11:00",
    endTime: "13:00",
    moduleId: "m2",
    teacherId: "t1",
    location: "Room 102"
  },
  {
    id: "s3",
    day: "Tuesday",
    startTime: "09:00",
    endTime: "11:00",
    moduleId: "m3",
    teacherId: "t2",
    location: "Room 201"
  },
  {
    id: "s4",
    day: "Tuesday",
    startTime: "11:00",
    endTime: "13:00",
    moduleId: "m4",
    teacherId: "t2",
    location: "Room 202"
  },
  {
    id: "s5",
    day: "Wednesday",
    startTime: "09:00",
    endTime: "11:00",
    moduleId: "m5",
    teacherId: "t3",
    location: "Room 301"
  },
  {
    id: "s6",
    day: "Wednesday",
    startTime: "11:00",
    endTime: "13:00",
    moduleId: "m6",
    teacherId: "t3",
    location: "Room 302"
  },
  {
    id: "s7",
    day: "Thursday",
    startTime: "09:00",
    endTime: "11:00",
    moduleId: "m7",
    teacherId: "t4",
    location: "Room 401"
  },
  {
    id: "s8",
    day: "Thursday",
    startTime: "11:00",
    endTime: "13:00",
    moduleId: "m8",
    teacherId: "t5",
    location: "Room 402"
  },
  {
    id: "s9",
    day: "Friday",
    startTime: "09:00",
    endTime: "11:00",
    moduleId: "m1",
    teacherId: "t1",
    location: "Room 501"
  },
  {
    id: "s10",
    day: "Friday",
    startTime: "11:00",
    endTime: "13:00",
    moduleId: "m3",
    teacherId: "t2",
    location: "Room 502"
  },
  {
    id: "s11",
    day: "Monday",
    startTime: "14:00",
    endTime: "16:00",
    moduleId: "m5",
    teacherId: "t3",
    location: "Room 103"
  },
  {
    id: "s12",
    day: "Wednesday",
    startTime: "14:00",
    endTime: "16:00",
    moduleId: "m7",
    teacherId: "t4",
    location: "Room 303"
  }
];

export const DEFAULT_OBLIGATORY_HOURS = 16;

// Helper functions to work with the data
export const getTeacherById = (id: string): Teacher | undefined => {
  return teachers.find(teacher => teacher.id === id);
};

export const getModuleById = (id: string): Module | undefined => {
  return modules.find(module => module.id === id);
};

export const getTeacherSchedule = (teacherId: string): ScheduleSlot[] => {
  return scheduleSlots.filter(slot => slot.teacherId === teacherId);
};

export const getTeacherSupplementHours = (teacherId: string): number => {
  const teacher = getTeacherById(teacherId);
  if (!teacher) return 0;
  
  const diff = teacher.totalScheduledHours - teacher.obligatoryHours;
  return diff > 0 ? diff : 0;
};
