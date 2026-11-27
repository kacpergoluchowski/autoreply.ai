import { ArrowDownUp, ChevronDown, Search } from "lucide-react";

export function BusinessFilters() {
  return (
    <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
      <label className="flex h-12 w-full max-w-[586px] items-center gap-3 rounded-full bg-[#f0f0f8] px-5 text-[#465682] focus-within:outline-2 focus-within:outline-violet-500 sm:w-1/2">
        <Search aria-hidden="true" className="size-5 shrink-0" />
        <input
          type="search"
          aria-label="Szukaj firmy"
          placeholder="Szukaj firmy..."
          className="w-full min-w-0 bg-transparent text-base placeholder:text-[#465682] focus:outline-none"
        />
      </label>

      <div className="relative w-full max-w-[232px]">
        <ArrowDownUp aria-hidden="true" className="pointer-events-none absolute top-1/2 left-4 size-[18px] -translate-y-1/2 text-[#465682]" />
        <select
          aria-label="Sortuj firmy"
          defaultValue="newest"
          className="h-12 w-full cursor-pointer appearance-none rounded-[18px] border border-[#dddfee] bg-transparent pr-10 pl-11 text-sm text-[#09090b] focus-visible:outline-2 focus-visible:outline-violet-500"
        >
          <option value="newest">Ostatnio dodane</option>
          <option value="oldest">Najstarsze</option>
          <option value="name">Nazwa A–Z</option>
        </select>
        <ChevronDown aria-hidden="true" className="pointer-events-none absolute top-1/2 right-4 size-[18px] -translate-y-1/2 text-[#465682]" />
      </div>
    </div>
  );
}
