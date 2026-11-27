BEGIN;

ALTER TABLE public.business_memberships
  DROP CONSTRAINT business_memberships_business_id_fkey,
  ADD CONSTRAINT business_memberships_business_id_fkey
    FOREIGN KEY (business_id) REFERENCES public.businesses (id) ON DELETE CASCADE;

ALTER TABLE public.channel_profiles
  DROP CONSTRAINT channel_profiles_business_id_fkey,
  ADD CONSTRAINT channel_profiles_business_id_fkey
    FOREIGN KEY (business_id) REFERENCES public.businesses (id) ON DELETE CASCADE;

COMMIT;
