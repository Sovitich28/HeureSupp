import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabaseServiceKey = import.meta.env.VITE_SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseAnonKey || !supabaseServiceKey) {
  throw new Error('Missing Supabase environment variables');
}

// Create the regular Supabase client
const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true
  }
});

// Create admin client with service role key
const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

export { supabase, supabaseAdmin };

// Database types based on your current data models
export type Database = {
  public: {
    Tables: {
      teachers: {
        Row: {
          id: string;
          name: string;
          email: string;
          department: string;
          obligatory_hours: number;
          total_scheduled_hours: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          email: string;
          department: string;
          obligatory_hours: number;
          total_scheduled_hours?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          email?: string;
          department?: string;
          obligatory_hours?: number;
          total_scheduled_hours?: number;
          created_at?: string;
        };
      };
      subjects: {
        Row: {
          id: string;
          name: string;
          department: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          department: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          department?: string;
          created_at?: string;
        };
      };
      teacher_subjects: {
        Row: {
          id: string;
          teacher_id: string;
          subject_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          teacher_id: string;
          subject_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          teacher_id?: string;
          subject_id?: string;
          created_at?: string;
        };
      };
      schedules: {
        Row: {
          id: string;
          day: string;
          start_time: string;
          end_time: string;
          subject_id: string;
          teacher_id: string;
          location: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          day: string;
          start_time: string;
          end_time: string;
          subject_id: string;
          teacher_id: string;
          location: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          day?: string;
          start_time?: string;
          end_time?: string;
          subject_id?: string;
          teacher_id?: string;
          location?: string;
          created_at?: string;
        };
      };
    };
  };
};
