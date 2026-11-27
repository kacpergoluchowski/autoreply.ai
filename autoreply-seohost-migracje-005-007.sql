BEGIN;

-- 005-google-automation-settings.sql
CREATE TABLE public.google_automation_settings (
  channel_profile_id integer PRIMARY KEY REFERENCES public.channel_profiles (id) ON DELETE CASCADE,
  prompt text NOT NULL DEFAULT '' CHECK (char_length(prompt) <= 4000),
  publication_mode text NOT NULL DEFAULT 'review' CHECK (publication_mode IN ('review', 'automatic')),
  rating_groups text[] NOT NULL DEFAULT ARRAY['4-5']
    CHECK (rating_groups <@ ARRAY['1-2', '3', '4-5']
      AND COALESCE(array_ndims(rating_groups), 1) = 1
      AND cardinality(rating_groups) <= 3),
  include_rating_only boolean NOT NULL DEFAULT false,
  signature text NOT NULL DEFAULT '' CHECK (char_length(signature) <= 120),
  reply_language text NOT NULL DEFAULT 'pl' CHECK (reply_language IN ('pl', 'en', 'review')),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 006-google-automation-rating-range.sql
ALTER TABLE public.google_automation_settings
  DROP CONSTRAINT google_automation_settings_rating_groups_check;

UPDATE public.google_automation_settings
SET rating_groups = CASE
  WHEN rating_groups @> ARRAY['1-2', '3', '4-5'] THEN ARRAY['1-5']
  WHEN rating_groups @> ARRAY['3', '4-5'] THEN ARRAY['3-5']
  ELSE ARRAY['5']
END;

ALTER TABLE public.google_automation_settings
  ALTER COLUMN rating_groups SET DEFAULT ARRAY['5'],
  ADD CONSTRAINT google_automation_settings_rating_groups_check
    CHECK (rating_groups IN (ARRAY['1-5'], ARRAY['3-5'], ARRAY['5']));

-- 007-business-delete-cascade.sql
ALTER TABLE public.business_memberships
  DROP CONSTRAINT business_memberships_business_id_fkey,
  ADD CONSTRAINT business_memberships_business_id_fkey
    FOREIGN KEY (business_id) REFERENCES public.businesses (id) ON DELETE CASCADE;

ALTER TABLE public.channel_profiles
  DROP CONSTRAINT channel_profiles_business_id_fkey,
  ADD CONSTRAINT channel_profiles_business_id_fkey
    FOREIGN KEY (business_id) REFERENCES public.businesses (id) ON DELETE CASCADE;

COMMIT;
