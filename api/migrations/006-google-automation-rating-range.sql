BEGIN;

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

COMMIT;
