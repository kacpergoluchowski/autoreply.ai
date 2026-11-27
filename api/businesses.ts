import { cache } from "react";
import { getDatabase } from "@/api/db";

export async function createBusiness(userId: number, name: string) {
  await getDatabase().query(
    `WITH business AS (
       INSERT INTO public.businesses (name) VALUES ($1) RETURNING id
     )
     INSERT INTO public.business_memberships (user_id, business_id, role)
     SELECT $2, id, 'owner' FROM business`,
    [name, userId],
  );
}

export async function listBusinesses(userId: number) {
  const { rows } = await getDatabase().query<{ id: number; name: string; profileCount: number }>(
    `SELECT business.id, business.name, count(profile.id)::integer AS "profileCount"
     FROM public.business_memberships AS membership
     JOIN public.businesses AS business ON business.id = membership.business_id
     LEFT JOIN public.channel_profiles AS profile ON profile.business_id = business.id
       AND profile.encrypted_access_token IS NOT NULL
     WHERE membership.user_id = $1
     GROUP BY business.id
     ORDER BY business.created_at DESC, business.id DESC`,
    [userId],
  );

  return rows;
}

export const getBusinessDetails = cache(async (userId: number, businessId: number) => {
  const { rows } = await getDatabase().query<{
    name: string;
    role: "owner" | "member";
    facebookName: string | null;
    googleName: string | null;
  }>(
    `SELECT business.name, membership.role, profile.display_name AS "facebookName",
       (SELECT google.display_name FROM public.channel_profiles AS google
        WHERE google.business_id = business.id AND google.platform = 'google'
          AND google.encrypted_access_token IS NOT NULL
        ORDER BY google.id LIMIT 1) AS "googleName"
     FROM public.business_memberships AS membership
     JOIN public.businesses AS business ON business.id = membership.business_id
     LEFT JOIN public.channel_profiles AS profile ON profile.business_id = business.id
       AND profile.platform = 'facebook' AND profile.encrypted_access_token IS NOT NULL
     WHERE membership.user_id = $1 AND membership.business_id = $2
     ORDER BY profile.id
     LIMIT 1`,
    [userId, businessId],
  );

  return rows[0];
});
