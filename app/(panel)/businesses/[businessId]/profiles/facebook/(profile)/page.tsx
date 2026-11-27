import { Settings } from "lucide-react";
import { notFound, redirect } from "next/navigation";
import { getSessionUserId } from "@/api/auth/session";
import { getFacebookProfile } from "@/api/channel-profiles";
import { readFacebookPosts } from "@/api/facebook";
import { Button } from "@/components/button";
import { BusinessStats } from "@/features/businesses/business-stats";
import { facebookProfileStats } from "@/features/businesses/data/stats";
import { disconnectProfile } from "@/features/businesses/disconnect-profile-action";
import { DisconnectProfileButton } from "@/features/businesses/disconnect-profile-button";
import { FacebookPosts } from "@/features/businesses/facebook-posts";
import { FacebookProfilePreview } from "@/features/businesses/facebook-profile-preview";

export default async function FacebookProfilePage({ params }: { params: Promise<{ businessId: string }> }) {
  const userId = await getSessionUserId();
  if (userId === null) redirect("/login");

  const { businessId } = await params;
  const id = Number(businessId);
  if (!/^\d{1,10}$/.test(businessId) || id < 1 || id > 2147483647) notFound();

  const profile = await getFacebookProfile(userId, id);
  if (!profile?.name || !profile.pageId || !profile.encryptedToken) notFound();

  const result = await readFacebookPosts(id, profile.pageId, profile.encryptedToken).catch(() => null);

  return (
    <>
      <BusinessStats label="Podsumowanie profilu Facebooka" items={facebookProfileStats(result?.totalCount ?? null)} grouped />
      <div className="mt-7 grid items-start gap-5 xl:grid-cols-[minmax(0,1.85fr)_minmax(0,1fr)]">
        <FacebookPosts businessId={id} posts={result?.posts ?? null} />
        <div className="grid min-w-0 gap-3">
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="secondary" disabled className="px-4!">
              <span className="inline-flex items-center gap-2 text-[#354364]">
                <Settings aria-hidden="true" className="size-[18px]" />
                Ustawienia profilu
              </span>
            </Button>
            <DisconnectProfileButton
              action={disconnectProfile.bind(null, id, "facebook")}
              title="Odłączyć stronę Facebooka?"
              description="Aby ponownie przeglądać posty i komentarze w AutoReply AI, trzeba będzie podłączyć stronę jeszcze raz."
              disabled={profile.role !== "owner"}
            />
          </div>
          <FacebookProfilePreview name={profile.name} postsLoaded={result !== null} />
        </div>
      </div>
    </>
  );
}
