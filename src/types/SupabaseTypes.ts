
export interface Teacher {
  id: string;
  name: string;
  email: string;
  department: string;
  obligatory_hours: number;
  total_scheduled_hours: number;
  created_at: string;
}

export interface Subject {
  id: string;
  name: string;
  department: string;
  created_at: string;
}

export interface TeacherSubject {
  id: string;
  teacher_id: string;
  subject_id: string;
  created_at: string;
}

export interface Schedule {
  id: string;
  day: string;
  start_time: string;
  end_time: string;
  subject_id: string;
  teacher_id: string;
  location: string;
  created_at: string;
}

export interface Profile {
  id: string;
  username: string;
  role: "controller" | "teacher";
  updated_at: string;
  avatar_url: string | null;
}
