import { Calendar, ChevronRight, MessageCircle } from "lucide-react";
import Link from "next/link";
import type { FacebookPost } from "@/api/facebook";

const dateFormat = new Intl.DateTimeFormat("pl-PL", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Warsaw" });

export function FacebookPosts({ businessId, posts }: { businessId: number; posts: FacebookPost[] | null }) {
  return (
    <section className="min-w-0 rounded-[20px] border border-[#eeeef6] bg-[#faf9fd] p-5 shadow-[0_3px_8px_#24255b0a]">
      <h2 className="text-xl font-bold tracking-tight text-[#09090b] sm:text-2xl">Posty Facebooka</h2>
      {posts === null ? (
        <p className="mt-3 text-[#354364]">Nie udało się pobrać postów z Facebooka.</p>
      ) : posts.length === 0 ? (
        <p className="mt-3 text-[#354364]">Brak opublikowanych postów.</p>
      ) : (
        <ul className="mt-4 grid gap-2">
          {posts.map(({ id, message, createdAt, commentCount }) => (
            <li key={id}>
              <Link
                href={`/businesses/${businessId}/profiles/facebook/posts/${encodeURIComponent(id)}`}
                prefetch={false}
                className="flex cursor-pointer items-center gap-4 rounded-2xl border border-[#eeeef6] p-3 focus-visible:outline-2 focus-visible:outline-violet-600"
              >
                <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#eee8fc] text-[#465682]">
                  <MessageCircle className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-[#09090b]">{message || "Post bez tekstu"}</p>
                  <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-[#354364]">
                    {createdAt && (
                      <time dateTime={createdAt} className="inline-flex items-center gap-2">
                        <Calendar aria-hidden="true" className="size-4" />
                        {dateFormat.format(new Date(createdAt))}
                      </time>
                    )}
                    <span className="inline-flex items-center gap-2">
                      <MessageCircle aria-hidden="true" className="size-4" />
                      <span className="sr-only">Liczba komentarzy:</span>
                      {commentCount ?? "—"}
                    </span>
                  </div>
                </div>
                <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-[#f1f1f9] text-[#465682]">
                  <ChevronRight className="size-5" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
