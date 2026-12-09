-- Clerk user ids ("user_...") are not UUIDs and live outside neon_auth.
ALTER TABLE profiles DROP CONSTRAINT IF EXISTS profiles_id_fkey;
ALTER TABLE resumes DROP CONSTRAINT IF EXISTS resumes_user_id_fkey;
ALTER TABLE portfolios DROP CONSTRAINT IF EXISTS portfolios_user_id_fkey;
ALTER TABLE profiles ALTER COLUMN id TYPE TEXT USING id::text;
ALTER TABLE resumes ALTER COLUMN user_id TYPE TEXT USING user_id::text;
ALTER TABLE portfolios ALTER COLUMN user_id TYPE TEXT USING user_id::text;
