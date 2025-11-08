# HeurSupp - Teacher Schedule Management System

A comprehensive web application for managing teacher schedules, tracking teaching hours, and optimizing educational resource allocation in academic institutions.

> **Academic Project**: This is a multidisciplinary project developed as part of the first year curriculum of the Superior Cycle at the Higher School of Computer Science (ESI), Sidi Bel Abbès, Algeria.

## 📋 Overview

**HeurSupp** (Heures Supplémentaires) is designed to help educational institutions efficiently manage teacher workloads, class schedules, and supplementary teaching hours. The system provides role-based access for administrators (controllers) and teachers, enabling transparent workload tracking and schedule optimization.

## ✨ Key Features

- **Dual-Role System**: Separate dashboards for administrators and teachers
- **Teacher Management**: Create, update, and manage teacher profiles with department assignments
- **Schedule Management**: Create and manage weekly teaching schedules with time slot allocation
- **Hours Tracking**: 
  - Track obligatory vs. scheduled teaching hours
  - Calculate supplementary hours (overtime)
  - Identify missing hours to meet minimum requirements
  - Visual progress indicators
- **Resource Management**:
  - Departments organization
  - Subject/Module management
  - Classroom (Salle) allocation with capacity tracking
- **Subject Assignment**: Link teachers to their specialized subjects
- **Conflict Prevention**: Avoid scheduling conflicts for teachers and rooms
- **Responsive Design**: Mobile-friendly interface for on-the-go access

## 🛠️ Technologies Used

- **Frontend**: React 18 + TypeScript
- **Build Tool**: Vite
- **UI Components**: Shadcn/ui (Radix UI)
- **Styling**: Tailwind CSS
- **State Management**: TanStack Query (React Query)
- **Routing**: React Router v6
- **Backend**: Supabase (PostgreSQL + Authentication)
- **Forms**: React Hook Form + Zod validation
- **Icons**: Lucide React

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn or bun
- Supabase account and project

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Sovitich28/heure-supp.git
   cd heure-supp
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   # or
   bun install
   ```

3. **Set up environment variables**
   
   Create a `.env` file in the root directory with your Supabase credentials:
   ```env
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   VITE_SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
   ```
   
   > **Note**: Copy `.env.example` to `.env` and fill in your actual Supabase credentials.
   > Get these values from your Supabase project dashboard: Project Settings → API

4. **Run the development server**
   ```bash
   npm run dev
   # or
   yarn dev
   # or
   bun dev
   ```

5. **Open your browser**
   
   Navigate to `http://localhost:5173` (or the port shown in your terminal)

## 📦 Build for Production

```bash
npm run build
# or
yarn build
# or
bun run build
```

The production-ready files will be generated in the `dist` directory.

## 🎯 Core Functionality

### For Controllers (Administrators)
- **Teacher Management**
  - Add new teachers with email and password
  - Edit teacher information (name, department, subjects, obligatory hours)
  - Delete teachers (removes from all tables including auth)
  - View all teachers with their workload status
  
- **Schedule Management**
  - Create weekly schedules with specific time slots
  - Assign teachers to subjects they're qualified for
  - Allocate classrooms/rooms for each session
  - Edit and delete existing schedules
  - Filter schedules by day or teacher

- **Resource Management**
  - Create and manage departments
  - Add subjects organized by department
  - Manage classrooms (salles) with capacity information
  - Automatic subject filtering by department

- **Hours Monitoring**
  - View all teachers' workload at a glance
  - Track obligatory vs. scheduled hours
  - Identify teachers with supplement hours (overtime)
  - Spot teachers with missing hours

### For Teachers
- **Personal Dashboard**
  - View weekly teaching schedule
  - See all assigned classes with times and rooms
  - Track personal teaching hours

- **Hours Overview**
  - Obligatory hours (required minimum)
  - Total scheduled hours (current workload)
  - Supplement hours (extra hours beyond minimum)
  - Visual progress bar showing fulfillment percentage

## 🗄️ Database Setup

The application uses Supabase as the backend. Follow these steps to set up your database:

### Step 1: Run the Database Setup Script

1. **Navigate to your Supabase project dashboard**
2. **Open the SQL Editor** (found in the left sidebar)
3. **Click "New Query"**
4. **Copy the entire contents** of the `database-setup.sql` file in the root directory
5. **Paste it into the SQL Editor**
6. **Click "Run"** (or press Ctrl+Enter)

This will create all necessary tables, policies, triggers, and sample data.

### Step 2: Create Your Admin Account

1. **Sign up** on your application with an email that contains the word **"controller"**
   - Example: `admin.controller@yourschool.edu`
   - Example: `controller@esi-sba.dz`
   - Any password you choose
2. The system will **automatically assign you the controller role**
3. **Sign in** with your credentials

### Step 3: Start Using the Application

Once logged in as a controller, you can:
- ✅ Add and manage teachers
- ✅ Create and assign subjects
- ✅ Manage departments and classrooms
- ✅ Create schedules for teachers
- ✅ Monitor teacher workloads and hours

**Note:** Only users with emails containing "controller" will have admin privileges. All other users will be assigned the teacher role.

## � Database Structure

The application uses the following main tables:

- **`profiles`** - User profiles with role-based access (controller/teacher)
- **`teachers`** - Teacher information including obligatory hours and scheduled hours
- **`subjects`** - Course/module definitions organized by department
- **`teacher_subjects`** - Many-to-many relationship linking teachers to their subjects
- **`schedules`** - Weekly schedule entries with time slots, teachers, subjects, and rooms
- **`departement`** - Academic departments (Computer Science, Mathematics, etc.)
- **`salle`** - Classroom/room information with capacity and type

### Key Features:
- **Automatic Hour Calculation**: Teacher scheduled hours are automatically updated via triggers when schedules are created/modified/deleted
- **Role-Based Security**: Row Level Security (RLS) policies ensure controllers can manage all data while teachers can only view their own information
- **Referential Integrity**: Foreign key constraints ensure data consistency across all tables

## �👥 User Roles

### Controller (Administrator)
- Full access to all system features
- Manage teachers, subjects, departments, and rooms
- Create and modify schedules
- View all teacher workloads

### Teacher
- View personal teaching schedule
- Track obligatory vs. scheduled hours
- Monitor supplementary hours
- View hour fulfillment progress

## 🔧 Troubleshooting

### Common Issues

**Problem: "Failed to fetch" error when logging in**
- **Solution**: Check that your `.env` file has the correct Supabase URL and anon key
- Verify that `src/integrations/supabase/client.ts` uses the correct project credentials

**Problem: "User not allowed" when creating teachers**
- **Solution**: Make sure you're logged in as a controller (email contains "controller")
- Verify RLS policies are properly set up in Supabase

**Problem: Teacher dashboard shows no data**
- **Solution**: Ensure the teacher has been assigned to subjects and has schedules created
- Check that the teacher record exists in the `teachers` table (not just auth.users)

**Problem: Can't add schedules**
- **Solution**: Make sure you've selected a teacher, subject, and room (all are required)
- Verify that the teacher is assigned to the subject you're trying to schedule
- Check that rooms (salles) exist in the database

**Problem: Subjects not showing when adding teachers**
- **Solution**: First select a department, then subjects for that department will appear
- Ensure subjects exist for the selected department

## 🔒 Security

- **Row Level Security (RLS)**: All tables have RLS policies to protect data
- **Role-Based Access Control**: Controllers and teachers have different permissions
- **Automatic Role Assignment**: User roles are assigned based on email during signup
- **Secure Authentication**: Powered by Supabase Auth with encrypted passwords

## 🤝 Contributing

Contributions, issues, and feature requests are welcome! Feel free to check the issues page.

## 📧 Contact

For questions or support, please open an issue in the repository.
