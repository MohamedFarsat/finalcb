import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Profile = {
  id: string;
  email: string;
  display_name: string | null;
  role: 'participant' | 'admin';
  created_at: string;
};

export type Hackathon = {
  id: string;
  name: string;
  open_date: string;
  close_date: string;
  image_url: string | null;
  created_by: string | null;
  created_at: string;
};

export type Submission = {
  id: string;
  hackathon_id: string;
  user_id: string;
  project_name: string;
  description: string;
  github_url: string | null;
  demo_url: string | null;
  team_name: string;
  participant_name: string;
  screenshot_url: string | null;
  created_at: string;
  vote_count?: number;
  user_voted?: boolean;
};

export type Vote = {
  id: string;
  submission_id: string;
  user_id: string;
  created_at: string;
};
