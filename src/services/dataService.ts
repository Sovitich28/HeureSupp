import { supabase, supabaseAdmin } from "@/lib/supabase";
import { Teacher, Subject, TeacherSubject, Schedule } from "@/types/SupabaseTypes";

// Teacher related functions
export const fetchTeachers = async (): Promise<any[]> => {
  try {
    // Get all teachers with their subjects in a single query
    const { data: teachersData, error: teachersError } = await supabase
      .from('teachers')
      .select(`
        *,
        teacher_subjects (
          subjects (
            name,
            department
          )
        )
      `);
    
    if (teachersError) throw teachersError;
    
    // Transform data to match our application structure
    return teachersData.map(teacher => {
      const subjects = teacher.teacher_subjects
        ? teacher.teacher_subjects.map((ts: any) => ts.subjects.name)
        : [];
      
      return {
        id: String(teacher.id),
        name: String(teacher.name),
        email: String(teacher.email),
        department: String(teacher.department),
        obligatoryHours: Number(teacher.obligatory_hours),
        totalScheduledHours: Number(teacher.total_scheduled_hours || 0),
        subjects: subjects,
      };
    });
  } catch (error) {
    console.error("Error fetching teachers:", error);
    throw error;
  }
};

export const getTeacherById = async (id: string): Promise<any | null> => {
  try {
    // Get teacher data with subjects in a single query
    // Use LEFT JOIN (remove !inner) so teachers without subjects are still returned
    const { data, error } = await supabase
      .from('teachers')
      .select(`
        *,
        teacher_subjects (
          subjects (
            name,
            department
          )
        )
      `)
      .eq('id', id)
      .single();
    
    if (error) throw error;
    if (!data) return null;
    
    // Extract and transform subject data
    const subjects = data.teacher_subjects
      ? data.teacher_subjects.map((ts: any) => ts.subjects.name)
      : [];
    
    return {
      id: String(data.id),
      name: String(data.name),
      email: String(data.email),
      department: String(data.department),
      obligatoryHours: Number(data.obligatory_hours),
      totalScheduledHours: Number(data.total_scheduled_hours || 0),
      subjects: subjects,
    };
  } catch (error) {
    console.error(`Error fetching teacher ${id}:`, error);
    return null;
  }
};

export const createTeacher = async (teacher: {
  name: string;
  email: string;
  password: string;
  department: string;
  obligatoryHours: number;
  subjects?: string[];
}): Promise<any | null> => {
  try {
    // First check if teacher already exists
    const { data: existingTeacher } = await supabaseAdmin
      .from('teachers')
      .select('id')
      .eq('email', teacher.email)
      .single();

    if (existingTeacher) {
      throw new Error("A teacher with this email already exists");
    }

    // Create the auth user with admin client
    const { data: { user }, error: signUpError } = await supabaseAdmin.auth.admin.createUser({
      email: teacher.email,
      password: teacher.password,
      email_confirm: true,
      user_metadata: {
        full_name: teacher.name,
        is_teacher: true,
      }
    });

    if (signUpError) throw signUpError;
    if (!user) throw new Error("Failed to create user account");

    try {
      // Update the automatically created profile
      const { error: profileUpdateError } = await supabaseAdmin
        .from('profiles')
        .update({
          username: teacher.email,
          role: 'teacher',
          updated_at: new Date().toISOString()
        })
        .eq('id', user.id);

      if (profileUpdateError) {
        throw profileUpdateError;
      }

      // Create teacher record - MUST specify the ID to match the auth user
      const { data: teacherData, error: teacherError } = await supabaseAdmin
        .from('teachers')
        .insert({
          id: user.id, // Important: Link teacher to auth user
          name: teacher.name,
          email: teacher.email,
          department: teacher.department,
          obligatory_hours: teacher.obligatoryHours,
          total_scheduled_hours: 0
        })
        .select()
        .single();

      if (teacherError) {
        throw teacherError;
      }

      // Add teacher's subjects if provided
      if (teacher.subjects && teacher.subjects.length > 0) {
        for (const subjectName of teacher.subjects) {
          try {
            // Check if subject exists in the department
            const { data: existingSubject } = await supabaseAdmin
              .from('subjects')
              .select('id')
              .eq('name', subjectName)
              .eq('department', teacher.department)
              .single();
            
            let subjectId;
            
            if (existingSubject) {
              subjectId = existingSubject.id;
            } else {
              // Create new subject in the department
              const { data: newSubject, error: subjectError } = await supabaseAdmin
                .from('subjects')
                .insert({
                  name: subjectName,
                  department: teacher.department
                })
                .select()
                .single();

              if (subjectError) throw subjectError;
              subjectId = newSubject.id;
            }

            // Link subject to teacher
            const { error: linkError } = await supabaseAdmin
              .from('teacher_subjects')
              .insert({
                teacher_id: teacherData.id, // Use the generated teacher ID
                subject_id: subjectId
              });

            if (linkError) throw linkError;
          } catch (error) {
            console.error(`Error processing subject ${subjectName}:`, error);
            throw error;
          }
        }
      }

      return {
        id: String(teacherData.id),
        name: String(teacherData.name),
        email: String(teacherData.email),
        department: String(teacherData.department),
        obligatoryHours: Number(teacherData.obligatory_hours),
        totalScheduledHours: 0,
        subjects: teacher.subjects || [],
      };

    } catch (error) {
      // If anything fails after user creation, clean up the auth user
      await supabaseAdmin.auth.admin.deleteUser(user.id);
      throw error;
    }
  } catch (error: any) {
    console.error("Error creating teacher:", error);
    throw error;
  }
};

// Module related functions
export const fetchModules = async (): Promise<any[]> => {
  try {
    const { data, error } = await supabase
      .from('subjects')
      .select('*');
    
    if (error) throw error;
    
    return data.map(subject => ({
      id: String(subject.id),
      name: String(subject.name),
      department: String(subject.department),
      hoursPerWeek: 0, // This would need to be added to your schema
    }));
  } catch (error) {
    console.error("Error fetching modules:", error);
    throw error;
  }
};

// Schedule related functions
export const fetchSchedules = async (): Promise<any[]> => {
  try {
    const { data, error } = await supabase
      .from('schedules')
      .select('*, salle(id, name, type, capacity)'); // Join with salle table
    
    if (error) throw error;
    
    return data.map(schedule => ({
      id: String(schedule.id),
      day: String(schedule.day),
      startTime: String(schedule.start_time),
      endTime: String(schedule.end_time),
      moduleId: String(schedule.subject_id),
      teacherId: String(schedule.teacher_id),
      salleId: String(schedule.salle_id), // Changed from location
      salleName: schedule.salle ? String(schedule.salle.name) : 'N/A' // Add salle name for display
    }));
  } catch (error) {
    console.error("Error fetching schedules:", error);
    throw error;
  }
};

export const getTeacherSchedule = async (teacherId: string): Promise<any[]> => {
  try {
    const { data, error } = await supabase
      .from('schedules')
      .select('*, subjects(name), salle(id, name, type, capacity)') // Added salle join
      .eq('teacher_id', teacherId);
    
    if (error) throw error;
    
    return data.map(schedule => ({
      id: String(schedule.id),
      day: String(schedule.day),
      startTime: String(schedule.start_time),
      endTime: String(schedule.end_time),
      moduleId: String(schedule.subject_id),
      moduleName: (schedule.subjects as any)?.name || 'Unknown',
      teacherId: String(schedule.teacher_id),
      salleId: String(schedule.salle_id), // Changed from location
      location: schedule.salle ? String(schedule.salle.name) : 'N/A' // Keep location for display
    }));
  } catch (error) {
    console.error(`Error fetching schedule for teacher ${teacherId}:`, error);
    return [];
  }
};

export const createSchedule = async (schedule: {
  day: string;
  startTime: string;
  endTime: string;
  moduleId: string;
  teacherId: string;
  salleId: string; // Changed from location to salleId
}): Promise<any | null> => {
  try {
    const { data, error } = await supabase
      .from('schedules')
      .insert({
        day: schedule.day,
        start_time: schedule.startTime,
        end_time: schedule.endTime,
        subject_id: schedule.moduleId,
        teacher_id: schedule.teacherId,
        salle_id: schedule.salleId // Changed from location to salle_id
      })
      .select()
      .single();
    
    if (error) throw error;
    
    return {
      id: String(data.id),
      day: String(data.day),
      startTime: String(data.start_time),
      endTime: String(data.end_time),
      moduleId: String(data.subject_id),
      teacherId: String(data.teacher_id),
      salleId: String(data.salle_id) // Changed from location to salleId
    };
  } catch (error) {
    console.error("Error creating schedule:", error);
    return null;
  }
};

export const updateSchedule = async (id: string, schedule: {
  day?: string;
  startTime?: string;
  endTime?: string;
  moduleId?: string;
  teacherId?: string;
  salleId?: string; // Changed from location to salleId
}): Promise<boolean> => {
  try {
    const updateData: any = {};
    
    if (schedule.day) updateData.day = schedule.day;
    if (schedule.startTime) updateData.start_time = schedule.startTime;
    if (schedule.endTime) updateData.end_time = schedule.endTime;
    if (schedule.moduleId) updateData.subject_id = schedule.moduleId;
    if (schedule.teacherId) updateData.teacher_id = schedule.teacherId;
    if (schedule.salleId) updateData.salle_id = schedule.salleId; // Changed from location to salle_id
    
    const { error } = await supabase
      .from('schedules')
      .update(updateData)
      .eq('id', id);
    
    if (error) throw error;
    
    return true;
  } catch (error) {
    console.error(`Error updating schedule ${id}:`, error);
    return false;
  }
};

export const deleteSchedule = async (id: string): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('schedules')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
    
    return true;
  } catch (error) {
    console.error(`Error deleting schedule ${id}:`, error);
    return false;
  }
};

// Subject assignment functions
export const assignSubjectToTeacher = async (teacherId: string, subjectName: string): Promise<boolean> => {
  try {
    // Get the teacher to find their department
    const { data: teacherData, error: teacherError } = await supabase
      .from('teachers')
      .select('department')
      .eq('id', teacherId)
      .single();
    
    if (teacherError) throw teacherError;
    
    // Check if subject exists
    let subjectId;
    const { data: existingSubject } = await supabase
      .from('subjects')
      .select('id')
      .eq('name', subjectName)
      .single();
    
    if (existingSubject) {
      subjectId = existingSubject.id;
    } else {
      // Create new subject
      const { data: newSubject, error: subjectError } = await supabase
        .from('subjects')
        .insert({
          name: subjectName,
          department: teacherData.department
        })
        .select()
        .single();
      
      if (subjectError) throw subjectError;
      subjectId = newSubject.id;
    }
    
    // Check if assignment already exists
    const { data: existingAssignment } = await supabase
      .from('teacher_subjects')
      .select('id')
      .eq('teacher_id', teacherId)
      .eq('subject_id', subjectId)
      .single();
    
    if (existingAssignment) {
      // Already assigned
      return true;
    }
    
    // Create new assignment
    const { error } = await supabase
      .from('teacher_subjects')
      .insert({
        teacher_id: teacherId,
        subject_id: subjectId
      });
    
    if (error) throw error;
    
    return true;
  } catch (error) {
    console.error(`Error assigning subject to teacher ${teacherId}:`, error);
    return false;
  }
};

export const removeSubjectFromTeacher = async (teacherId: string, subjectName: string): Promise<boolean> => {
  try {
    // Find subject ID
    const { data: subject, error: subjectError } = await supabase
      .from('subjects')
      .select('id')
      .eq('name', subjectName)
      .single();
    
    if (subjectError) throw subjectError;
    
    // Remove assignment
    const { error } = await supabase
      .from('teacher_subjects')
      .delete()
      .eq('teacher_id', teacherId)
      .eq('subject_id', subject.id);
    
    if (error) throw error;
    
    return true;
  } catch (error) {
    console.error(`Error removing subject from teacher ${teacherId}:`, error);
    return false;
  }
};

// Settings related functions
export const updateDefaultObligatoryHours = async (hours: number): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('teachers')
      .update({ obligatory_hours: hours })
      .neq('id', '00000000-0000-0000-0000-000000000000'); // Update all teachers
    
    if (error) throw error;
    
    return true;
  } catch (error) {
    console.error(`Error updating obligatory hours:`, error);
    return false;
  }
};

export const updateTeacherHours = async (teacherId: string, hours: number): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('teachers')
      .update({ obligatory_hours: hours })
      .eq('id', teacherId);
    
    if (error) throw error;
    
    return true;
  } catch (error) {
    console.error(`Error updating teacher hours:`, error);
    return false;
  }
};

// Salle (room) related functions
export const fetchSalles = async (): Promise<any[]> => {
  try {
    const { data, error } = await supabase
      .from('salle')
      .select('*');
    if (error) throw error;
    return data.map((salle) => ({
      id: salle.id,
      name: salle.name,
      type: salle.type,
      capacity: salle.capacity,
      createdAt: salle.created_at,
    }));
  } catch (error) {
    console.error("Error fetching salles:", error);
    throw error;
  }
};

// Departments CRUD
export const fetchDepartments = async (): Promise<any[]> => {
  const { data, error } = await supabase.from('departement').select('*').order('name');
  if (error) throw error;
  return data || [];
};

export const createDepartment = async (dep: { name: string; description?: string }) => {
  const { data, error } = await supabase.from('departement').insert(dep).select().single();
  if (error) throw error;
  return data;
};

export const updateDepartment = async (id: string, dep: { name: string; description?: string }) => {
  const { data, error } = await supabase.from('departement').update(dep).eq('id', id).select().single();
  if (error) throw error;
  return data;
};

export const deleteDepartment = async (id: string) => {
  const { error } = await supabase.from('departement').delete().eq('id', id);
  if (error) throw error;
  return true;
};

// Subjects CRUD
export const fetchSubjects = async (): Promise<any[]> => {
  const { data, error } = await supabase.from('subjects').select('*').order('name');
  if (error) throw error;
  return data || [];
};

export const createSubject = async (subject: { name: string; department: string }) => {
  const { data, error } = await supabase.from('subjects').insert(subject).select().single();
  if (error) throw error;
  return data;
};

export const updateSubject = async (id: string, subject: { name: string; department: string }) => {
  const { data, error } = await supabase.from('subjects').update(subject).eq('id', id).select().single();
  if (error) throw error;
  return data;
};

export const deleteSubject = async (id: string) => {
  const { error } = await supabase.from('subjects').delete().eq('id', id);
  if (error) throw error;
  return true;
};

// Salles CRUD
export const createSalle = async (salle: { name: string; type: string; capacity?: number }) => {
  const { data, error } = await supabase.from('salle').insert(salle).select().single();
  if (error) throw error;
  return data;
};

export const updateSalle = async (id: string, salle: { name: string; type: string; capacity?: number }) => {
  const { data, error } = await supabase.from('salle').update(salle).eq('id', id).select().single();
  if (error) throw error;
  return data;
};

export const deleteSalle = async (id: string) => {
  const { error } = await supabase.from('salle').delete().eq('id', id);
  if (error) throw error;
  return true;
};

// Teacher update/delete
export const updateTeacher = async (id: string, data: any) => {
  try {
    // Update teacher basic info with admin client
    const { error } = await supabaseAdmin
      .from('teachers')
      .update({
        name: data.name,
        email: data.email,
        department: data.department,
        obligatory_hours: data.obligatoryHours || 16,
      })
      .eq('id', id);
    
    if (error) throw error;

    // Handle subjects update
    if (data.subjects && Array.isArray(data.subjects)) {
      // First get current subject assignments
      const { data: currentAssignments } = await supabaseAdmin
        .from('teacher_subjects')
        .select('subjects(name)')
        .eq('teacher_id', id);

      const currentSubjects = currentAssignments?.map(item => 
        (item.subjects as any)?.name || ''
      ).filter(Boolean) || [];

      // Remove subjects that are no longer assigned
      for (const subject of currentSubjects) {
        if (!data.subjects.includes(subject)) {
          // Use admin client for subject removal
          const { data: subjectData } = await supabaseAdmin
            .from('subjects')
            .select('id')
            .eq('name', subject)
            .single();

          if (subjectData) {
            await supabaseAdmin
              .from('teacher_subjects')
              .delete()
              .eq('teacher_id', id)
              .eq('subject_id', subjectData.id);
          }
        }
      }

      // Add new subjects
      for (const subject of data.subjects) {
        if (!currentSubjects.includes(subject)) {
          // Check if subject exists or create it with admin client
          let subjectId;
          const { data: existingSubject } = await supabaseAdmin
            .from('subjects')
            .select('id')
            .eq('name', subject)
            .single();
          
          if (existingSubject) {
            subjectId = existingSubject.id;
          } else {
            const { data: newSubject, error: subjectError } = await supabaseAdmin
              .from('subjects')
              .insert({
                name: subject,
                department: data.department
              })
              .select()
              .single();
            
            if (subjectError) throw subjectError;
            subjectId = newSubject.id;
          }
          
          // Link subject to teacher with admin client
          const { error: linkError } = await supabaseAdmin
            .from('teacher_subjects')
            .insert({
              teacher_id: id,
              subject_id: subjectId
            });

          if (linkError) throw linkError;
        }
      }
    }

    return true;
  } catch (error) {
    console.error('Error updating teacher:', error);
    throw error;
  }
};

export const deleteTeacher = async (id: string) => {
  try {
    // Delete teacher subjects first (foreign key constraint)
    const { error: teacherSubjectsError } = await supabaseAdmin
      .from('teacher_subjects')
      .delete()
      .eq('teacher_id', id);
    
    if (teacherSubjectsError) {
      console.error("Error deleting teacher subjects:", teacherSubjectsError);
    }

    // Delete teacher schedules (foreign key constraint)
    const { error: schedulesError } = await supabaseAdmin
      .from('schedules')
      .delete()
      .eq('teacher_id', id);
    
    if (schedulesError) {
      console.error("Error deleting teacher schedules:", schedulesError);
    }
    
    // Delete the teacher from the teachers table
    const { error: teacherError } = await supabaseAdmin
      .from('teachers')
      .delete()
      .eq('id', id);
    
    if (teacherError) throw teacherError;

    // Delete the user profile
    const { error: profileError } = await supabaseAdmin
      .from('profiles')
      .delete()
      .eq('id', id);
    
    if (profileError) {
      console.error("Error deleting profile:", profileError);
    }

    // Delete the user from auth.users
    const { error: deleteUserError } = await supabaseAdmin.auth.admin.deleteUser(id);
    
    if (deleteUserError) throw deleteUserError;

    return true;
  } catch (error) {
    console.error(`Error deleting teacher ${id}:`, error);
    throw error;
  }
};
