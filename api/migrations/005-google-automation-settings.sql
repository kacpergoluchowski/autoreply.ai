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
