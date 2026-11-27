import { cache } from "react";
import { getDatabase } from "@/api/db";

export const getFacebookProfile = cache(async (userId: number, businessId: number) => {
  const { rows } = await getDatabase().query<{
    role: "owner" | "member";
    name: string | null;
    pageId: string | null;
    encryptedToken: string | null;
  }>(
    `SELECT membership.role, profile.display_name AS name,
       profile.external_id AS "pageId", profile.encrypted_access_token AS "encryptedToken"
     FROM public.business_memberships AS membership
     LEFT JOIN public.channel_profiles AS profile ON profile.business_id = membership.business_id
       AND profile.platform = 'facebook' AND profile.encrypted_access_token IS NOT NULL
     WHERE membership.user_id = $1 AND membership.business_id = $2
     ORDER BY profile.id
     LIMIT 1`,
    [userId, businessId],
  );
  return rows[0];
});

export async function getGoogleProfile(userId: number, businessId: number) {
  const { rows: [profile] } = await getDatabase().query<{ name: string; location: string; encryptedToken: string; role: "owner" | "member" }>(
    `SELECT membership.role, profile.display_name AS name, profile.external_id AS location,
       profile.encrypted_access_token AS "encryptedToken"
     FROM public.business_memberships AS membership
     JOIN public.channel_profiles AS profile ON profile.business_id = membership.business_id
     WHERE membership.user_id = $1 AND membership.business_id = $2
       AND profile.platform = 'google' AND profile.encrypted_access_token IS NOT NULL
     ORDER BY profile.id LIMIT 1`,
    [userId, businessId],
  );
  return profile;
}

export async function disconnectChannelProfile(userId: number, businessId: number, platform: "facebook" | "google") {
  await getDatabase().query(
    `DELETE FROM public.channel_profiles AS profile
     USING public.business_memberships AS membership
     WHERE profile.business_id = membership.business_id
       AND membership.business_id = $2 AND membership.user_id = $1
       AND membership.role = 'owner' AND profile.platform = $3`,
    [userId, businessId, platform],
  );
}

export async function connectChannelProfile(userId: number, businessId: number, platform: "facebook" | "google", externalId: string, name: string, token: string) {
  const result = await getDatabase().query(
    `INSERT INTO public.channel_profiles AS profile (business_id, platform, external_id, display_name, encrypted_access_token)
     SELECT business_id, $3, $4, $5, $6
     FROM public.business_memberships
     WHERE user_id = $1 AND business_id = $2 AND role = 'owner'
     ON CONFLICT (platform, external_id) DO UPDATE
     SET display_name = EXCLUDED.display_name, encrypted_access_token = EXCLUDED.encrypted_access_token
     WHERE profile.business_id = EXCLUDED.business_id`,
    [userId, businessId, platform, externalId, name, token],
  );
  return result.rowCount === 1;
}
