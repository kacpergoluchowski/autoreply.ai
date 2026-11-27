BEGIN;

CREATE TABLE public.businesses (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL CHECK (btrim(name) <> ''),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.business_memberships (
  user_id integer NOT NULL REFERENCES public.users(id),
  business_id integer NOT NULL REFERENCES public.businesses(id),
  role text NOT NULL CHECK (role IN ('owner', 'member')),
  PRIMARY KEY (user_id, business_id)
);

COMMIT;
