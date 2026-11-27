import type { ReactNode } from "react";
import { notFound, redirect } from "next/navigation";
import { getSessionUserId } from "@/api/auth/session";
import { getFacebookProfile } from "@/api/channel-profiles";
import { PanelHeader } from "@/features/panel/panel-header";

export default async function FacebookProfileLayout({ children, params }: {
  children: ReactNode;
  params: Promise<{ businessId: string }>;
}) {
  const userId = await getSessionUserId();
  if (userId === null) redirect("/login");

  const { businessId } = await params;
  const id = Number(businessId);
  if (!/^\d{1,10}$/.test(businessId) || id < 1 || id > 2147483647) notFound();
  if (!(await getFacebookProfile(userId, id))?.name) notFound();

  return (
    <>
      <PanelHeader
        title="Facebook"
        description="Zarządzaj podłączonym profilem i komunikacją."
      />
      {children}
    </>
  );
}
