"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getSessionUserId } from "@/api/auth/session";
import { getDatabase } from "@/api/db";

export async function deleteBusiness(businessId: number, _previousMessage: string) {
  if (!Number.isInteger(businessId) || businessId < 1 || businessId > 2147483647) return "Nieprawidłowa firma.";
  const userId = await getSessionUserId();
  if (userId === null) redirect("/login");

  try {
    const result = await getDatabase().query(
      `DELETE FROM public.businesses AS business
       USING public.business_memberships AS membership
       WHERE business.id = $1 AND membership.business_id = business.id
         AND membership.user_id = $2 AND membership.role = 'owner'`,
      [businessId, userId],
    );
    if (result.rowCount !== 1) return "Firma jest niedostępna lub nie masz uprawnień do jej usunięcia.";
  } catch (error) {
    console.error("Nie udało się usunąć firmy", error);
    return "Nie udało się usunąć firmy. Spróbuj ponownie.";
  }

  revalidatePath("/businesses");
  revalidatePath(`/businesses/${businessId}`, "layout");
  redirect("/businesses");
}
