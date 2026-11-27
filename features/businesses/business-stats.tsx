import type { LucideIcon } from "lucide-react";

type Stat = {
  label: string;
  value: string | number;
  icon: LucideIcon;
  color: string;
  compactValue?: boolean;
};

export function BusinessStats({ items, label, grouped = false }: { items: Stat[]; label: string; grouped?: boolean }) {
  return (
    <ul aria-label={label} className={grouped
      ? "mt-8 grid grid-cols-1 rounded-[30px] border border-white/45 bg-[#612cf6] bg-[radial-gradient(ellipse_at_top_left,#a058fc,transparent_55%),radial-gradient(ellipse_at_bottom_right,#a058fc,transparent_55%),linear-gradient(180deg,#ffffff26,transparent_40%)] py-3 shadow-[inset_0_1px_0_#ffffff73,0_8px_24px_#612cf640] min-[480px]:grid-cols-2 xl:grid-cols-4 xl:py-8"
      : "mt-6 grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 lg:gap-6 xl:grid-cols-4"}>
      {items.map((stat) => <StatCard key={stat.label} {...stat} grouped={grouped} />)}
    </ul>
  );
}

function StatCard({ label, value, icon: Icon, color, compactValue, grouped }: Stat & { grouped: boolean }) {
  return (
    <li className={grouped
      ? "relative px-6 py-5 xl:px-[clamp(1.5rem,3vw,3.75rem)] xl:py-1 xl:not-first:before:absolute xl:not-first:before:inset-y-3 xl:not-first:before:left-0 xl:not-first:before:w-px xl:not-first:before:bg-white/30"
      : "min-h-40 rounded-[20px] border border-[#eeeef6] bg-[#faf9fd] px-6 py-5 shadow-[0_3px_8px_#24255b0a]"}>
      <span className={`grid place-items-center rounded-[14px] ${grouped ? "size-13 border border-white/35 bg-white/20 text-white" : `size-11 ${color}`}`}>
        <Icon aria-hidden="true" className="size-6" />
      </span>
      <p className={`mt-3 leading-none font-bold tracking-tight ${grouped ? "text-white" : "text-[#09090b]"} ${compactValue ? "text-3xl" : "text-4xl"}`}>
        {value}
      </p>
      <p className={`mt-1 text-base leading-6 sm:text-lg ${grouped ? "text-white" : "text-[#354364]"}`}>{label}</p>
    </li>
  );
}
