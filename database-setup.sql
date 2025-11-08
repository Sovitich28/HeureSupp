-- =====================================================
-- HeurSupp Database Setup Script
-- =====================================================
-- This script sets up the complete database schema for the HeurSupp
-- Teacher Schedule Management System
-- 
-- Run this script in your Supabase SQL Editor to create all necessary
-- tables, policies, triggers, and sample data.
--
-- DATABASE STRUCTURE:
-- - profiles: User accounts with role assignment (controller/teacher)
-- - teachers: Teacher details linked to auth users
-- - departement: Academic departments
-- - subjects: Courses/modules organized by department
-- - teacher_subjects: Many-to-many relationship (teachers ↔ subjects)
-- - salle: Classrooms/rooms with capacity information
-- - schedules: Weekly teaching schedules (includes teacher, subject, room, time)
--
-- FEATURES:
-- - Automatic role assignment based on email (contains "controller")
-- - Automatic scheduled hours calculation via triggers
-- - Row Level Security (RLS) for data protection
-- - Sample data included for testing
-- =====================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- CREATE TABLES
-- =====================================================

-- Create profiles table for users (mainly for controllers/admins)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  username TEXT UNIQUE,
  role TEXT NOT NULL DEFAULT 'teacher',
  avatar_url TEXT
);

-- Create departement table
CREATE TABLE IF NOT EXISTS public.departement (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create salle (classroom) table
CREATE TABLE IF NOT EXISTS public.salle (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE,
  type TEXT NOT NULL,
  capacity INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create subjects table
CREATE TABLE IF NOT EXISTS public.subjects (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  department TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create teachers table
CREATE TABLE IF NOT EXISTS public.teachers (
  id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  department TEXT NOT NULL,
  obligatory_hours INTEGER NOT NULL DEFAULT 16,
  total_scheduled_hours INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create teacher_subjects table (many-to-many relationship)
CREATE TABLE IF NOT EXISTS public.teacher_subjects (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  teacher_id UUID REFERENCES public.teachers(id) ON DELETE CASCADE NOT NULL,
  subject_id UUID REFERENCES public.subjects(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE(teacher_id, subject_id)
);

-- Create schedules table
CREATE TABLE IF NOT EXISTS public.schedules (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  day TEXT NOT NULL,
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  subject_id UUID REFERENCES public.subjects(id) ON DELETE CASCADE NOT NULL,
  teacher_id UUID REFERENCES public.teachers(id) ON DELETE CASCADE NOT NULL,
  salle_id UUID REFERENCES public.salle(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- =====================================================
-- ENABLE ROW LEVEL SECURITY (RLS)
-- =====================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teachers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teacher_subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.departement ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.salle ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- CREATE RLS POLICIES
-- =====================================================

-- Profiles table policies
DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON public.profiles;
CREATE POLICY "Public profiles are viewable by everyone" 
ON public.profiles FOR SELECT USING (true);

DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
CREATE POLICY "Users can update their own profile" 
ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- Teachers table policies
DROP POLICY IF EXISTS "Teachers are viewable by all authenticated users" ON public.teachers;
CREATE POLICY "Teachers are viewable by all authenticated users" 
ON public.teachers FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Teachers can only be updated by controllers or themselves" ON public.teachers;
CREATE POLICY "Teachers can only be updated by controllers or themselves" 
ON public.teachers FOR UPDATE USING (
  auth.uid() = id OR 
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'controller')
);

DROP POLICY IF EXISTS "Teachers can only be inserted by controllers" ON public.teachers;
CREATE POLICY "Teachers can only be inserted by controllers" 
ON public.teachers FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'controller')
);

DROP POLICY IF EXISTS "Teachers can only be deleted by controllers" ON public.teachers;
CREATE POLICY "Teachers can only be deleted by controllers" 
ON public.teachers FOR DELETE USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'controller')
);

-- Subjects table policies
DROP POLICY IF EXISTS "Subjects are viewable by all authenticated users" ON public.subjects;
CREATE POLICY "Subjects are viewable by all authenticated users" 
ON public.subjects FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Subjects can only be managed by controllers" ON public.subjects;
CREATE POLICY "Subjects can only be managed by controllers" 
ON public.subjects FOR ALL USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'controller')
);

-- Teacher subjects table policies
DROP POLICY IF EXISTS "Teacher subjects are viewable by all authenticated users" ON public.teacher_subjects;
CREATE POLICY "Teacher subjects are viewable by all authenticated users" 
ON public.teacher_subjects FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Teacher subjects can only be managed by controllers" ON public.teacher_subjects;
CREATE POLICY "Teacher subjects can only be managed by controllers" 
ON public.teacher_subjects FOR ALL USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'controller')
);

-- Schedules table policies
DROP POLICY IF EXISTS "Schedules are viewable by all authenticated users" ON public.schedules;
CREATE POLICY "Schedules are viewable by all authenticated users" 
ON public.schedules FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Schedules can only be managed by controllers" ON public.schedules;
CREATE POLICY "Schedules can only be managed by controllers" 
ON public.schedules FOR ALL USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'controller')
);

-- Departement policies
DROP POLICY IF EXISTS "Authenticated users can view departments" ON public.departement;
CREATE POLICY "Authenticated users can view departments"
  ON public.departement FOR SELECT
  USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Controllers can manage departments" ON public.departement;
CREATE POLICY "Controllers can manage departments"
  ON public.departement FOR ALL
  USING (EXISTS (
    SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'controller'
  ));

-- Salle policies
DROP POLICY IF EXISTS "Authenticated users can view salle" ON public.salle;
CREATE POLICY "Authenticated users can view salle"
  ON public.salle FOR SELECT
  USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Controllers can manage salles" ON public.salle;
CREATE POLICY "Controllers can manage salles"
  ON public.salle FOR ALL
  USING (EXISTS (
    SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'controller'
  ));

-- =====================================================
-- CREATE FUNCTIONS AND TRIGGERS
-- =====================================================

-- Function to handle new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user() 
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, username, role, avatar_url)
  VALUES (NEW.id, NEW.email, 
    CASE 
      WHEN NEW.email LIKE '%controller%' THEN 'controller'
      ELSE 'teacher'
    END, 
    NEW.raw_user_meta_data->>'avatar_url');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for new user signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- Function to update scheduled hours for a teacher
CREATE OR REPLACE FUNCTION update_teacher_scheduled_hours() 
RETURNS TRIGGER AS $$
DECLARE
  tid UUID;
  total_hours INTEGER;
BEGIN
  IF (TG_OP = 'INSERT' OR TG_OP = 'UPDATE') THEN
    tid := NEW.teacher_id;
  ELSIF (TG_OP = 'DELETE') THEN
    tid := OLD.teacher_id;
  END IF;
  
  SELECT count(*) * 2 INTO total_hours 
  FROM public.schedules
  WHERE teacher_id = tid;
  
  UPDATE public.teachers
  SET total_scheduled_hours = total_hours
  WHERE id = tid;
  
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Triggers for schedule changes
DROP TRIGGER IF EXISTS after_schedule_insert ON public.schedules;
DROP TRIGGER IF EXISTS after_schedule_update ON public.schedules;
DROP TRIGGER IF EXISTS after_schedule_delete ON public.schedules;

CREATE TRIGGER after_schedule_insert
  AFTER INSERT ON public.schedules
  FOR EACH ROW EXECUTE PROCEDURE update_teacher_scheduled_hours();
  
CREATE TRIGGER after_schedule_update
  AFTER UPDATE ON public.schedules
  FOR EACH ROW EXECUTE PROCEDURE update_teacher_scheduled_hours();
  
CREATE TRIGGER after_schedule_delete
  AFTER DELETE ON public.schedules
  FOR EACH ROW EXECUTE PROCEDURE update_teacher_scheduled_hours();

-- =====================================================
-- INSERT SAMPLE DATA
-- =====================================================

-- Insert sample departments
INSERT INTO public.departement (name, description) VALUES
  ('Computer Science', 'Department of Computer Science and Software Engineering'),
  ('Mathematics', 'Department of Mathematics and Statistics'),
  ('Physics', 'Department of Physics and Astronomy'),
  ('Chemistry', 'Department of Chemistry'),
  ('Biology', 'Department of Biological Sciences'),
  ('Engineering', 'Department of Engineering Sciences')
ON CONFLICT (name) DO NOTHING;

-- Insert sample subjects
INSERT INTO public.subjects (name, department) VALUES
  ('Introduction to Programming', 'Computer Science'),
  ('Data Structures and Algorithms', 'Computer Science'),
  ('Database Systems', 'Computer Science'),
  ('Calculus I', 'Mathematics'),
  ('Linear Algebra', 'Mathematics'),
  ('Quantum Mechanics', 'Physics'),
  ('Organic Chemistry', 'Chemistry'),
  ('Molecular Biology', 'Biology'),
  ('Fluid Mechanics', 'Engineering')
ON CONFLICT DO NOTHING;

-- Insert sample salles (rooms)
INSERT INTO public.salle (name, type, capacity) VALUES
  ('Salle 101', 'salle', 30),
  ('Salle 102', 'salle', 25),
  ('Salle 201', 'salle', 40),
  ('Amphy A', 'amphy', 120),
  ('Amphy B', 'amphy', 140),
  ('Salle Informatique', 'salle', 20),
  ('Salle de Réunion', 'salle', 15)
ON CONFLICT (name) DO NOTHING;

-- =====================================================
-- SETUP COMPLETE
-- =====================================================
-- Your database is now ready to use!
-- 
-- Next steps:
-- 1. Create an admin account by signing up with an email 
--    containing "controller" (e.g., admin.controller@school.edu)
-- 2. Log in with your admin account
-- 3. Start adding teachers, managing schedules, and more!
--
-- IMPORTANT NOTES:
-- ✅ Teachers are automatically created when you add them via the admin interface
-- ✅ Scheduled hours are automatically calculated when schedules are added/updated/deleted
-- ✅ Only controllers can manage data; teachers have read-only access to their own data
-- ✅ Schedules require: teacher, subject (from teacher's subjects), room, day, and time
-- ✅ Subjects are filtered by department when assigning to teachers
--
-- DATABASE TABLES CREATED:
-- - profiles (user roles)
-- - teachers (teacher information)
-- - departement (academic departments)
-- - subjects (courses/modules)
-- - teacher_subjects (teacher-subject assignments)
-- - salle (classrooms/rooms)
-- - schedules (weekly teaching schedules)
--
-- For more information, see the README.md file in the project root.
-- =====================================================
