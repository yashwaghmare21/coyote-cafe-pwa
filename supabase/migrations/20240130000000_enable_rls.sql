-- 1. Enable RLS for the table
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- 2. Create a policy: Allow anyone to read profiles
CREATE POLICY "Public profiles are viewable by everyone" 
ON profiles FOR SELECT 
USING (true);

-- 3. Create a policy: Allow users to only update their own profile
CREATE POLICY "Users can update own profile" 
ON profiles FOR UPDATE 
USING (auth.uid() = id);
