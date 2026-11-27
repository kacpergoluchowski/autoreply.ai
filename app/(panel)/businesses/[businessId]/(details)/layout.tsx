import type { ReactNode } from "react";
import { notFound, redirect } from "next/navigation";
import { getSessionUserId } from "@/api/auth/session";
import { getBusinessDetails } from "@/api/businesses";
import { getFacebookProfile, getGoogleProfile } from "@/api/channel-profiles";
import { facebookConfig, readFacebookCommentCount } from "@/api/facebook";
import { googleConfig, readGoogleReviews } from "@/api/google";
import { BusinessProfiles } from "@/features/businesses/business-profiles";
import { BusinessStats } from "@/features/businesses/business-stats";
import { businessDetailStats } from "@/features/businesses/data/stats";
import { PanelHeader } from "@/features/panel/panel-header";

export default async function BusinessLayout({ children, params }: {
  children: ReactNode;
  params: Promise<{ businessId: string }>;
}) {
  const userId = await getSessionUserId();
  if (userId === null) redirect("/login");

  const { businessId } = await params;
  const id = Number(businessId);
  if (!/^\d{1,10}$/.test(businessId) || id < 1 || id > 2147483647) notFound();

  const business = await getBusinessDetails(userId, id);
  if (!business) notFound();

  const configured = Boolean(facebookConfig());
  const googleConfigured = Boolean(googleConfig());
  const facebookName = configured ? business.facebookName : null;
  const connectedProfiles = Number(Boolean(facebookName)) + Number(Boolean(business.googleName));
  const [facebookInteractions, googleInteractions] = await Promise.all([
    facebookName
      ? getFacebookProfile(userId, id).then((profile) =>
          profile?.pageId && profile.encryptedToken
            ? readFacebookCommentCount(id, profile.pageId, profile.encryptedToken)
            : null,
        ).catch(() => null)
      : 0,
    business.googleName
      ? getGoogleProfile(userId, id).then(async (profile) =>
          profile ? (await readGoogleReviews(id, profile.location, profile.encryptedToken)).length : null,
        ).catch(() => null)
      : 0,
  ]);

  return (
    <>
      <PanelHeader title={business.name} description="Zarządzaj profilami, ustawieniami i komunikacją tej firmy." />
      <BusinessStats label="Podsumowanie firmy" items={businessDetailStats(connectedProfiles, Number(configured) + Number(googleConfigured))} grouped />
      <BusinessProfiles
        businessId={id}
        businessName={business.name}
        isOwner={business.role === "owner"}
        facebookName={facebookName}
        googleName={business.googleName}
        facebookInteractions={facebookInteractions}
        googleInteractions={googleInteractions}
        canConnect={configured && business.role === "owner"}
        canConnectGoogle={googleConfigured && business.role === "owner"}
      />
      {children}
    </>
  );
}
