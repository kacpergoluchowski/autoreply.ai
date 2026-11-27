import { Activity, ChevronRight, CircleCheck, Flower2, Leaf, MessageCircle, Sparkles, type LucideIcon } from "lucide-react";
import Link from "next/link";

const appearances = [
  { icon: Leaf, color: "bg-[#fbe7df] text-[#905a38]" },
  { icon: Activity, color: "bg-[#e4f1fb] text-[#365985]" },
  { icon: Flower2, color: "bg-[#f5ebe4] text-[#905a38]" },
];

const metrics = [
  { label: "Nowe interakcje", value: "0", icon: MessageCircle, color: "text-[#465682]" },
  { label: "Odpowiedzi AI", value: "0", icon: Sparkles, color: "text-[#6535ff]" },
  { label: "Wskaźnik odp.", value: "0%", icon: CircleCheck, color: "text-[#465682]" },
];

const profilePlural = new Intl.PluralRules("pl");

export function BusinessCard({ id, name, profileCount }: { id: number; name: string; profileCount: number }) {
  const { icon: BusinessIcon, color } = appearances[id % appearances.length];
  const connected = profileCount > 0;
  const profileLabel = profileCount === 1 ? "profil" : profilePlural.select(profileCount) === "few" ? "profile" : "profili";

  return (
    <li className="relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-5 rounded-[20px] border border-[#e8e4f5] bg-[#faf9fd] p-4 shadow-[0_5px_14px_#493b8210] sm:px-6 xl:min-h-[120px] xl:grid-cols-[minmax(0,1.7fr)_minmax(0,3fr)_auto] xl:gap-x-6">
      <div className="flex min-w-0 items-center gap-4 xl:gap-7">
        <span className={`grid size-14 shrink-0 place-items-center rounded-[22px] xl:size-[72px] ${color}`}>
          <BusinessIcon aria-hidden="true" className="size-8 xl:size-9" />
        </span>
        <div className="min-w-0">
          <h3 className="text-lg leading-tight font-bold break-words text-[#09090b] xl:text-xl">
            <Link href={`/businesses/${id}`} prefetch={false} className="after:absolute after:inset-0 after:rounded-[20px] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-violet-600">
              {name}
            </Link>
          </h3>
          <p className="mt-1 text-sm text-[#354364] xl:text-base">{profileCount} {profileLabel}</p>
          <p className={`mt-1 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs leading-none font-medium ${connected ? "bg-[#d9f5e2] text-[#078522]" : "bg-[#eeeef7] text-[#354364]"}`}>
            <span aria-hidden="true" className="size-2 rounded-full bg-current" />
            {connected ? "Podłączona" : "Nieaktywna"}
          </p>
        </div>
      </div>

      <dl className="col-span-2 grid min-w-0 grid-cols-3 gap-2 border-t border-[#e2e2ef] pt-4 xl:col-span-1 xl:col-start-2 xl:row-start-1 xl:gap-0 xl:border-t-0 xl:pt-0">
        {metrics.map((metric) => (
          <BusinessCardMetric key={metric.label} {...metric} />
        ))}
      </dl>

      <span aria-hidden="true" className="col-start-2 row-start-1 grid size-12 place-items-center rounded-full bg-[#eeebfa] text-[#465682] xl:col-start-3">
        <ChevronRight className="size-6" />
      </span>
    </li>
  );
}

function BusinessCardMetric({ label, value, icon: Icon, color }: {
  label: string;
  value: string;
  icon: LucideIcon;
  color: string;
}) {
  return (
    <div className="relative flex min-w-0 flex-col xl:border-l xl:border-[#e2e2ef] xl:ps-[clamp(2.25rem,4vw,4.5rem)]">
      <dt className="order-last mt-1 text-xs leading-tight text-[#354364] xl:text-sm">{label}</dt>
      <dd>
        <Icon aria-hidden="true" className={`mb-2 size-5 xl:absolute xl:top-0 xl:start-[clamp(0.5rem,1.65vw,2rem)] xl:size-6 ${color}`} />
        <span className="text-xl leading-tight font-bold text-[#09090b]">{value}</span>
      </dd>
    </div>
  );
}
