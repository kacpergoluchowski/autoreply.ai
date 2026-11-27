"use server";

import { getSessionUserId } from "@/api/auth/session";
import { getDatabase } from "@/api/db";

const profile = `
  SELECT p.id FROM public.channel_profiles p
  JOIN public.business_memberships m ON m.business_id = p.business_id
  WHERE m.user_id = $1 AND p.business_id = $2 AND m.role = 'owner'
    AND p.platform = 'google' AND p.encrypted_access_token IS NOT NULL
  ORDER BY p.id LIMIT 1`;

export async function loadGoogleAutomation(businessId: number) {
  const userId = await getSessionUserId();
  if (userId === null) throw new Error("Brak sesji");
  const { rows: [settings] } = await getDatabase().query<{
    prompt: string; publication: string; ratings: string[];
    withoutComment: boolean; signature: string; language: string;
  }>(`SELECT s.prompt, s.publication_mode AS publication, s.rating_groups AS ratings,
      s.include_rating_only AS "withoutComment", s.signature, s.reply_language AS language
    FROM public.google_automation_settings s WHERE s.channel_profile_id = (${profile})`, [userId, businessId]);
  if (!settings) return null;

  return {
    prompt: settings.prompt,
    publication: settings.publication,
    withoutComment: settings.withoutComment ? "on" : "",
    signature: settings.signature,
    language: settings.language,
    rating: settings.ratings.includes("1-5") || settings.ratings.length === 3 ? "1-5"
      : settings.ratings.includes("3-5") || (settings.ratings.includes("3") && settings.ratings.includes("4-5")) ? "3-5"
      : "5",
  };
}

export async function saveGoogleAutomation(businessId: number, data: FormData) {
  const userId = await getSessionUserId();
  if (userId === null) return false;
  const prompt = data.get("prompt");
  const signature = data.get("signature");
  const publication = data.get("publication");
  const language = data.get("language");
  if (typeof prompt !== "string" || prompt.length > 4000 || typeof signature !== "string" ||
      signature.length > 120 || (publication !== "review" && publication !== "automatic") ||
      (language !== "pl" && language !== "en" && language !== "review")) return false;

  const rating = data.get("rating");
  if (rating !== "1-5" && rating !== "3-5" && rating !== "5") return false;
  const result = await getDatabase().query(`
    INSERT INTO public.google_automation_settings
      (channel_profile_id, prompt, publication_mode, rating_groups, include_rating_only, signature, reply_language)
    SELECT id, $3, $4, $5, $6, $7, $8 FROM (${profile}) AS selected
    ON CONFLICT (channel_profile_id) DO UPDATE SET
      prompt = EXCLUDED.prompt, publication_mode = EXCLUDED.publication_mode,
      rating_groups = EXCLUDED.rating_groups, include_rating_only = EXCLUDED.include_rating_only,
      signature = EXCLUDED.signature, reply_language = EXCLUDED.reply_language, updated_at = now()`,
    [userId, businessId, prompt, publication, [rating], data.has("withoutComment"), signature, language]);
  return result.rowCount === 1;
}
