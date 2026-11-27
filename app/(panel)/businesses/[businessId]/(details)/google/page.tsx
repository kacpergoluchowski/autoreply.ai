import { notFound, redirect } from "next/navigation";
import { getSessionUserId } from "@/api/auth/session";
import { getBusinessDetails } from "@/api/businesses";
import { listGoogleLocations } from "@/api/google";
import { selectGoogleLocation } from "@/features/businesses/connect-google-action";
import { getGoogleSelection } from "@/features/businesses/google-flow";
import { ProfilePicker } from "@/features/businesses/profile-picker";

export default async function GoogleLocationPicker({ params, searchParams }: {
  params: Promise<{ businessId: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { businessId } = await params;
  const id = Number(businessId);
  if (!/^\d{1,10}$/.test(businessId) || id < 1 || id > 2147483647) notFound();
  const userId = await getSessionUserId();
  if (userId === null) redirect("/login");
  const business = await getBusinessDetails(userId, id);
  if (business?.role !== "owner") notFound();
  if (business.googleName) redirect(`/businesses/${id}`);

  const selection = await getGoogleSelection(userId, id);
  const locations = selection ? await listGoogleLocations(selection.accessToken).catch(() => null) : null;
  const failed = (await searchParams).error === "1";

  return (
    <ProfilePicker
      folder={`/businesses/${id}`}
      title="Wybierz wizytówkę Google"
      action={selectGoogleLocation.bind(null, id)}
      label="Wizytówka Google"
      fieldName="locationId"
      options={locations}
      submitLabel="Podłącz wizytówkę"
      error={failed ? "Nie udało się podłączyć wizytówki." : undefined}
      emptyMessage={locations ? "Google nie zwrócił żadnej wizytówki." : "Wróć do firmy i spróbuj połączyć konto ponownie."}
    />
  );
}
