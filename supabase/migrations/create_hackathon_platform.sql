/*
  # ChatAndBuild Hackathon Platform Schema

  1. New Tables
    - `profiles`
      - `id` (uuid, primary key)
      - `email` (text)
      - `display_name` (text)
      - `role` (text, default 'participant')
      - `created_at` (timestamptz)
    
    - `hackathons`
      - `id` (uuid, primary key)
      - `name` (text)
      - `open_date` (timestamptz)
      - `close_date` (timestamptz)
      - `image_url` (text)
      - `created_by` (uuid, foreign key to profiles)
      - `created_at` (timestamptz)
    
    - `submissions`
      - `id` (uuid, primary key)
      - `hackathon_id` (uuid, foreign key to hackathons)
      - `user_id` (uuid, foreign key to profiles)
      - `project_name` (text)
      - `description` (text)
      - `github_url` (text)
      - `demo_url` (text)
      - `team_name` (text)
      - `participant_name` (text)
      - `screenshot_url` (text)
      - `created_at` (timestamptz)
    
    - `votes`
      - `id` (uuid, primary key)
      - `submission_id` (uuid, foreign key to submissions)
      - `user_id` (uuid, foreign key to profiles)
      - `created_at` (timestamptz)
      - Unique constraint on (submission_id, user_id)

  2. Security
    - Enable RLS on all tables
    - Profiles: readable by all, writable by owner
    - Hackathons: readable by all, writable by admins only
    - Submissions: readable by all, writable by authenticated users
    - Votes: readable by all, writable by authenticated users (with unique constraint)

  3. Storage Buckets
    - hackathon-images (public)
    - submission-screenshots (public)
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  display_name text,
  role text DEFAULT 'participant' NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Profiles are viewable by everyone"
  ON profiles FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id);

-- Create hackathons table
CREATE TABLE IF NOT EXISTS hackathons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  open_date timestamptz NOT NULL,
  close_date timestamptz NOT NULL,
  image_url text,
  created_by uuid REFERENCES profiles(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now() NOT NULL
);

ALTER TABLE hackathons ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Hackathons are viewable by everyone"
  ON hackathons FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Only admins can create hackathons"
  ON hackathons FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Only admins can update hackathons"
  ON hackathons FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Only admins can delete hackathons"
  ON hackathons FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Create submissions table
CREATE TABLE IF NOT EXISTS submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  hackathon_id uuid REFERENCES hackathons(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  project_name text NOT NULL,
  description text NOT NULL,
  github_url text,
  demo_url text,
  team_name text NOT NULL,
  participant_name text NOT NULL,
  screenshot_url text,
  created_at timestamptz DEFAULT now() NOT NULL
);

ALTER TABLE submissions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Submissions are viewable by everyone"
  ON submissions FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can create submissions"
  ON submissions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own submissions"
  ON submissions FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own submissions"
  ON submissions FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create votes table
CREATE TABLE IF NOT EXISTS votes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id uuid REFERENCES submissions(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  UNIQUE(submission_id, user_id)
);

ALTER TABLE votes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Votes are viewable by everyone"
  ON votes FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can vote"
  ON votes FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own votes"
  ON votes FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create storage buckets
INSERT INTO storage.buckets (id, name, public)
VALUES 
  ('hackathon-images', 'hackathon-images', true),
  ('submission-screenshots', 'submission-screenshots', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for hackathon-images
CREATE POLICY "Hackathon images are publicly accessible"
  ON storage.objects FOR SELECT
  TO public
  USING (bucket_id = 'hackathon-images');

CREATE POLICY "Admins can upload hackathon images"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'hackathon-images' AND
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Storage policies for submission-screenshots
CREATE POLICY "Submission screenshots are publicly accessible"
  ON storage.objects FOR SELECT
  TO public
  USING (bucket_id = 'submission-screenshots');

CREATE POLICY "Authenticated users can upload submission screenshots"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'submission-screenshots');

-- Function to create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, email, display_name)
  VALUES (new.id, new.email, new.raw_user_meta_data->>'display_name');
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile on signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
