ALTER TABLE public.channel_profiles
  ADD COLUMN IF NOT EXISTS encrypted_access_token text;
