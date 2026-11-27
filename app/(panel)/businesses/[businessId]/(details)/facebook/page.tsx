import { notFound, redirect } from "next/navigation";
import { getSessionUserId } from "@/api/auth/session";
import { getFacebookProfile } from "@/api/channel-profiles";
import { listFacebookPages } from "@/api/facebook";
import { selectFacebookPage } from "@/features/businesses/connect-facebook-action";
import { facebookSelectionCookie, getFacebookFlow } from "@/features/businesses/facebook-flow";
import { ProfilePicker } from "@/features/businesses/profile-picker";

export default async function FacebookPagePicker({ params, searchParams }: {
  params: Promise<{ businessId: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const businessId = Number((await params).businessId);
  if (!Number.isInteger(businessId) || businessId < 1 || businessId > 2147483647) notFound();
  const userId = await getSessionUserId();
  if (userId === null) redirect("/login");
  if ((await getFacebookProfile(userId, businessId))?.role !== "owner") notFound();

  const folder = `/businesses/${businessId}`;
  const selection = await getFacebookFlow(facebookSelectionCookie);
  const prefix = `${userId}:${businessId}:`;
  let pages: Awaited<ReturnType<typeof listFacebookPages>> = [];
  const errorCode = (await searchParams).error;
  let error = "";
  if (errorCode === "1") error = "Nie udało się podłączyć strony Facebooka.";
  if (errorCode === "unavailable") error = "Nie można przypisać tej strony do tej firmy. Sprawdź, czy strona jest już podłączona do innej firmy.";

  if (selection?.startsWith(prefix)) {
    try {
      pages = await listFacebookPages(selection.slice(prefix.length));
    } catch {
      error = "Nie udało się pobrać stron z Facebooka.";
    }
  } else if (!error) {
    error = "Rozpocznij połączenie ponownie z widoku firmy.";
  }

  return (
    <ProfilePicker
      folder={folder}
      title="Wybierz stronę Facebooka"
      action={selectFacebookPage.bind(null, businessId)}
      label="Strona Facebooka"
      fieldName="pageId"
      options={pages}
      submitLabel="Podłącz wybraną stronę"
      error={error}
      emptyMessage={error ? undefined : "Meta nie zwróciła żadnej strony do podłączenia."}
    />
  );
}
