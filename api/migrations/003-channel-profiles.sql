CREATE TABLE public.channel_profiles (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  business_id integer NOT NULL REFERENCES public.businesses(id),
  platform text NOT NULL,
  external_id text NOT NULL,
  display_name text NOT NULL,
  UNIQUE (platform, external_id)
);
