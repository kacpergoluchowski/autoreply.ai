import { redirect } from "next/navigation";
import { getSessionUserId } from "@/api/auth/session";
import { listBusinesses } from "@/api/businesses";
import { AddBusinessDialog } from "@/features/businesses/add-business-dialog";
import { BusinessCard } from "@/features/businesses/business-card";
import { BusinessFilters } from "@/features/businesses/business-filters";
import { BusinessStats } from "@/features/businesses/business-stats";
import { businessStats } from "@/features/businesses/data/stats";

export default async function BusinessesPage() {
  const userId = await getSessionUserId();
  if (userId === null) redirect("/login");

  const businesses = await listBusinesses(userId);
  const profileCount = businesses.reduce((total, business) => total + business.profileCount, 0);

  return (
    <>
      <BusinessStats label="Podsumowanie firm" items={businessStats(businesses.length, profileCount)} grouped />
      <div className="mt-12 flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl font-bold tracking-tight text-[#09090b] sm:text-3xl">Twoje firmy</h2>
        <AddBusinessDialog />
      </div>
      <BusinessFilters />
      {businesses.length > 0 && (
        <ul aria-label="Twoje firmy" className="mt-6 grid gap-3">
          {businesses.map((business) => <BusinessCard key={business.id} {...business} />)}
        </ul>
      )}
    </>
  );
}
