import { ArrowLeft, ChevronRight, Link2, MessageCircle, Zap } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/components/button";
import { AutomationSettingsDialog } from "@/features/businesses/automation-settings-dialog";
import { deleteBusiness } from "@/features/businesses/delete-business-action";
import { DisconnectProfileButton } from "@/features/businesses/disconnect-profile-button";
import { startFacebook } from "@/features/businesses/connect-facebook-action";
import { startGoogle } from "@/features/businesses/connect-google-action";

export function BusinessProfiles({ businessId, businessName, isOwner, facebookName, googleName, facebookInteractions, googleInteractions, canConnect, canConnectGoogle }: {
  businessId: number;
  businessName: string;
  isOwner: boolean;
  facebookName?: string | null;
  googleName: string | null;
  facebookInteractions: number | null;
  googleInteractions: number | null;
  canConnect: boolean;
  canConnectGoogle: boolean;
}) {
  return (
    <section className="mt-7 rounded-[20px] border border-[#eeeef6] bg-[#faf9fd] p-4 shadow-[0_3px_8px_#24255b0a] sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold tracking-tight text-[#09090b] sm:text-2xl">Profile firmy</h2>
        <div className="flex flex-wrap items-center gap-2">
          <Button href="/businesses" variant="secondary" className="px-4!">
            <span className="inline-flex items-center gap-2">
              <ArrowLeft aria-hidden="true" className="size-[18px]" />
              Wróć do firm
            </span>
          </Button>
          {googleName && canConnectGoogle && (
            <AutomationSettingsDialog businessId={businessId} />
          )}
          {isOwner && (
            <DisconnectProfileButton
              action={deleteBusiness.bind(null, businessId)}
              title={`Usunąć firmę „${businessName}”?`}
              description="Usuniesz firmę z AutoReply AI wraz z jej połączeniami i ustawieniami automatyzacji. Tej operacji nie można cofnąć."
              deleteBusiness
            />
          )}
        </div>
      </div>

      <div className="mt-4 grid gap-3">
        <ProfileCard
          name="Facebook"
          connected={Boolean(facebookName)}
          status={facebookName ? `Podłączony · ${facebookName}` : "Niepodłączony"}
          icon={<span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-[#0866ff] font-[Arial,sans-serif] text-[28px] leading-none font-bold text-white">f</span>}
          action={facebookName ? (
            <ProfileLink href={`/businesses/${businessId}/profiles/facebook`} label="Otwórz profil Facebooka" />
          ) : (
            <form action={startFacebook.bind(null, businessId)}>
              <ConnectButton disabled={!canConnect} />
            </form>
          )}
          interactions={facebookInteractions}
        />
        <ProfileCard
          name="Google Business Profile"
          connected={Boolean(googleName)}
          interactions={googleInteractions}
          status={googleName ? `Podłączony · ${googleName}` : "Niepodłączony"}
          icon={(
            <svg aria-hidden="true" viewBox="0 0 48 48" className="size-9 shrink-0">
              <path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.2h6.6c3.9-3.6 6.1-8.9 6.1-15.1Z" />
              <path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.4l-6.6-5.2c-1.8 1.2-4.1 1.9-6.9 1.9-5.3 0-9.8-3.6-11.4-8.4H5.8v5.3A20 20 0 0 0 24 44Z" />
              <path fill="#FBBC05" d="M12.6 27.9a12 12 0 0 1 0-7.8v-5.3H5.8a20 20 0 0 0 0 18.4l6.8-5.3Z" />
              <path fill="#EA4335" d="M24 11.7c3 0 5.7 1 7.8 3l5.8-5.8A19.2 19.2 0 0 0 24 4 20 20 0 0 0 5.8 14.8l6.8 5.3c1.6-4.8 6.1-8.4 11.4-8.4Z" />
            </svg>
          )}
          action={googleName ? (
            <ProfileLink href={`/businesses/${businessId}/profiles/google`} label="Otwórz profil Google" />
          ) : (
            <form action={startGoogle.bind(null, businessId)}>
              <ConnectButton disabled={!canConnectGoogle} />
            </form>
          )}
        />
      </div>
    </section>
  );
}

function ProfileCard({ name, status, connected, icon, action, interactions }: {
  name: string;
  status: string;
  connected?: boolean;
  icon: ReactNode;
  action: ReactNode;
  interactions: number | null;
}) {
  return (
    <div className="grid items-center gap-4 rounded-[18px] border border-[#eeeef6] px-5 py-4 shadow-[0_2px_5px_#24255b0a] xl:grid-cols-[minmax(0,1.8fr)_minmax(0,2.2fr)_8rem] xl:gap-0">
      <div className="flex min-w-0 items-center gap-4 sm:gap-7">
        {icon}
        <div className="min-w-0">
          <h3 className="text-lg leading-tight font-bold text-[#09090b]">{name}</h3>
          <p className={`mt-1 flex items-center gap-2 text-sm ${connected ? "text-[#078522]" : "text-[#56618a]"}`}>
            <span aria-hidden="true" className={`size-2 shrink-0 rounded-full ${connected ? "bg-[#078522]" : "bg-[#929cc5]"}`} />
            {status}
          </p>
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-3 text-sm text-[#56618a] xl:grid-cols-[1fr_1.2fr] xl:gap-0">
        <div className="flex flex-col xl:border-l xl:border-[#e2e2ef] xl:pl-8">
          <dt className="order-last pl-7">Interakcje</dt>
          <dd className="flex items-center gap-3 text-lg leading-tight font-bold text-[#09090b]">
            <MessageCircle aria-hidden="true" className="size-4 shrink-0 text-[#56618a]" />
            {interactions ?? "—"}
          </dd>
        </div>
        <div className="flex flex-col xl:border-l xl:border-[#e2e2ef] xl:pl-8">
          <dt className="order-last pl-7">Odpowiedzi AI</dt>
          <dd className="flex items-center gap-3 text-lg leading-tight font-bold text-[#09090b]">
            <Zap aria-hidden="true" className="size-4 shrink-0 text-[#56618a]" />
            —
          </dd>
        </div>
      </dl>

      <div className="flex justify-end xl:border-l xl:border-[#e2e2ef] xl:pl-4">
        {action}
      </div>
    </div>
  );
}

function ProfileLink({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} prefetch={false} aria-label={label} className="ml-auto grid size-[46px] cursor-pointer place-items-center rounded-full bg-[#f1f1f9] text-[#465682] focus-visible:outline-2 focus-visible:outline-violet-600">
      <ChevronRight aria-hidden="true" className="size-6" />
    </Link>
  );
}

function ConnectButton({ disabled }: { disabled: boolean }) {
  return (
    <button type="submit" disabled={disabled} className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-2xl bg-[#eee8fc] px-4 font-medium text-[#354364] disabled:cursor-default disabled:opacity-60">
      <Link2 aria-hidden="true" className="size-[18px]" />
      Podłącz
    </button>
  );
}
