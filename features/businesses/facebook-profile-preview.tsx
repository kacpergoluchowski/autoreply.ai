import { ChevronDown, Layers, MessageCircle, RefreshCw, Zap } from "lucide-react";

const rowClass = "flex min-h-12 flex-wrap items-center justify-between gap-x-3 gap-y-2 py-2 text-sm";
const labelClass = "flex items-center gap-3 font-medium text-[#09090b]";
const iconClass = "size-5 shrink-0 text-[#354364]";

export function FacebookProfilePreview({ name, postsLoaded }: { name: string; postsLoaded: boolean }) {
  return (
    <section className="min-w-0 rounded-[20px] border border-[#eeeef6] bg-[#faf9fd] p-5 shadow-[0_3px_8px_#24255b0a]">
      <h2 className="text-xl font-bold tracking-tight text-[#09090b] sm:text-2xl">Podgląd profilu</h2>
      <div className="mt-5 flex items-center gap-4">
        <span aria-hidden="true" className="grid size-14 shrink-0 place-items-center rounded-full bg-[#0866ff] font-[Arial,sans-serif] text-[40px] leading-none font-bold text-white">f</span>
        <div className="min-w-0">
          <p className="break-words text-lg font-bold text-[#09090b]">{name}</p>
          <p className="mt-1 flex items-center gap-2 text-sm text-[#354364]">
            <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-[#465682]" />
            Facebook
          </p>
        </div>
      </div>

      <dl className="mt-4 divide-y divide-[#eeeef6]">
        <div className={rowClass}>
          <dt className={labelClass}><RefreshCw aria-hidden="true" className={iconClass} />Ostatnia synchronizacja</dt>
          <dd>{postsLoaded ? "Przed chwilą" : "—"}</dd>
        </div>
        <div className={rowClass}>
          <dt className={labelClass}><Zap aria-hidden="true" className={iconClass} />Automatyczne odpowiedzi</dt>
          <dd>
            <button type="button" role="switch" aria-label="Automatyczne odpowiedzi" aria-checked={false} disabled className="flex h-6 w-11 items-center rounded-full bg-[#dddfee] p-0.5">
              <span aria-hidden="true" className="size-5 rounded-full bg-white shadow-sm" />
            </button>
          </dd>
        </div>
        <div className={rowClass}>
          <dt className={labelClass}><Layers aria-hidden="true" className={iconClass} />Tryb publikacji</dt>
          <dd className="relative">
            <select aria-label="Tryb publikacji" disabled className="h-8 appearance-none rounded-full border border-[#dddfee] bg-[#f1effa] px-3 pr-8 disabled:text-[#09090b] disabled:opacity-100">
              <option>Do zatwierdzenia</option>
            </select>
            <ChevronDown aria-hidden="true" className="pointer-events-none absolute top-1/2 right-2 size-4 -translate-y-1/2" />
          </dd>
        </div>
        <div className={rowClass}>
          <dt className={labelClass}><MessageCircle aria-hidden="true" className={iconClass} />Język odpowiedzi</dt>
          <dd className="relative">
            <select aria-label="Język odpowiedzi" disabled className="h-8 appearance-none rounded-full border border-[#dddfee] bg-[#f1effa] px-3 pr-8 disabled:text-[#09090b] disabled:opacity-100">
              <option>Polski</option>
            </select>
            <ChevronDown aria-hidden="true" className="pointer-events-none absolute top-1/2 right-2 size-4 -translate-y-1/2" />
          </dd>
        </div>
      </dl>

    </section>
  );
}
