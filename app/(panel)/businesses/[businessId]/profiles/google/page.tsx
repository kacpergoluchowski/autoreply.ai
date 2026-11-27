import { notFound, redirect } from "next/navigation";
import { getSessionUserId } from "@/api/auth/session";
import { getGoogleProfile } from "@/api/channel-profiles";
import { GoogleReviewsError, readGoogleReviews } from "@/api/google";
import { BusinessStats } from "@/features/businesses/business-stats";
import { googleProfileStats } from "@/features/businesses/data/stats";
import { GoogleReviews } from "@/features/businesses/google-reviews";
import { PanelHeader } from "@/features/panel/panel-header";

export default async function GoogleProfilePage({ params }: { params: Promise<{ businessId: string }> }) {
  const userId = await getSessionUserId();
  if (userId === null) redirect("/login");

  const { businessId } = await params;
  const id = Number(businessId);
  if (!/^\d{1,10}$/.test(businessId) || id < 1 || id > 2147483647) notFound();

  const profile = await getGoogleProfile(userId, id);
  if (!profile) notFound();
  let reviews = null;
  let errorMessage: string | undefined;
  try {
    reviews = await readGoogleReviews(id, profile.location, profile.encryptedToken);
  } catch (error) {
    if (error instanceof GoogleReviewsError && error.reason === "api-disabled") {
      errorMessage = "Odczyt opinii wymaga włączenia Google My Business API w projekcie Google Cloud.";
    } else if (error instanceof GoogleReviewsError && error.reason === "reconnect") {
      errorMessage = "Google odrzucił zapisany dostęp do wizytówki. Połączenie wymaga ponownej autoryzacji.";
    }
  }

  return (
    <div className="xl:flex xl:h-[calc(100dvh-59px)] xl:flex-col xl:[&>*]:shrink-0">
      <PanelHeader title="Google Business Profile" description={profile.name} />
      <BusinessStats label="Podsumowanie opinii Google" items={googleProfileStats(reviews)} grouped />
      <GoogleReviews reviews={reviews} errorMessage={errorMessage} businessId={id} canReply={profile.role === "owner"} />
    </div>
  );
}
