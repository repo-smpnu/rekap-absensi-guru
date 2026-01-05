-- Add subjects column to teachers
alter table teachers add column if not exists subjects text;

-- You might want to update the RLS or other things if necessary, but this is enough for now.
