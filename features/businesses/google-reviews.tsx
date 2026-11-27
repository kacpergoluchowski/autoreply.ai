"use client";

import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import type { GoogleReview } from "@/api/google";
import { Button } from "@/components/button";
import { ReplyForm } from "@/features/businesses/reply-form";
import { replyToGoogleReview } from "@/features/businesses/reply-to-google-review";

const ratings = new Map([["ONE", 1], ["TWO", 2], ["THREE", 3], ["FOUR", 4], ["FIVE", 5]]);
const dateFormat = new Intl.DateTimeFormat("pl-PL", { dateStyle: "medium", timeZone: "Europe/Warsaw" });

function originalComment(comment?: string) {
  if (!comment) return "";
  const original = /(?:^|\r?\n)[ \t]*\(Original\)[ \t]*\r?\n/i.exec(comment);
  if (original) return comment.slice(original.index + original[0].length).trim();
  return comment.split(/\r?\n[ \t]*\(Translated by Google\)[ \t]*(?=\r?\n|$)/i, 1)[0].trim();
}

export function GoogleReviews({ reviews, errorMessage, businessId, canReply }: {
  reviews: GoogleReview[] | null;
  errorMessage?: string;
  businessId: number;
  canReply: boolean;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = reviews?.find((review) => review.reviewId === selectedId) ?? reviews?.[0];

  return (
    <div className="mt-7 grid items-start gap-5 xl:min-h-0 xl:flex-1 xl:grid-cols-[minmax(0,1.07fr)_minmax(0,1fr)] xl:grid-rows-[minmax(0,1fr)]">
      <section className="min-w-0 rounded-[20px] border border-[#eeeef6] bg-[#faf9fd] p-5 shadow-[0_3px_8px_#24255b0a] xl:flex xl:max-h-full xl:flex-col">
        <h2 className="text-xl font-bold tracking-tight text-[#09090b] sm:text-2xl">Opinie Google</h2>
        {reviews === null ? (
          <p className="mt-3 text-sm text-[#354364]">{errorMessage ?? "Nie udało się pobrać opinii z Google."}</p>
        ) : reviews.length === 0 ? (
          <p className="mt-3 text-sm text-[#354364]">Ta wizytówka nie ma jeszcze opinii.</p>
        ) : (
          <ul aria-label="Lista opinii Google" className="mt-5 max-h-[60dvh] divide-y divide-[#eeeef6] overflow-y-auto overscroll-y-contain [scrollbar-gutter:stable] xl:min-h-0 xl:max-h-none">
            {reviews.map((review) => (
              <li key={review.reviewId}>
                <button
                  type="button"
                  aria-pressed={selected?.reviewId === review.reviewId}
                  onClick={() => setSelectedId(review.reviewId)}
                  className="flex min-h-[90px] w-full cursor-pointer items-center gap-4 rounded-[14px] border border-transparent px-3 py-4 text-left hover:bg-[#f4efff] focus-visible:outline-2 focus-visible:outline-violet-600 aria-pressed:border-[#a98aff] aria-pressed:bg-gradient-to-br aria-pressed:from-[#f5f0ff] aria-pressed:to-[#ece6fa]"
                >
                  <ReviewAvatar author={reviewAuthor(review)} />
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <span className="font-bold wrap-break-word text-[#09090b]">{reviewAuthor(review)}</span>
                      <ReviewRating value={review.starRating} />
                      <ReviewDate value={review.createTime} className="sm:ml-auto" />
                    </span>
                    <span className="mt-1 block truncate text-sm text-[#354364]">{originalComment(review.comment) || "Ocena bez komentarza"}</span>
                  </span>
                  {review.reviewReply && <RepliedBadge />}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
      <div className="grid min-w-0 gap-3 xl:max-h-full xl:overflow-y-auto xl:overscroll-y-contain">
        <div className="flex flex-wrap justify-end gap-2">
          <Button href={`/businesses/${businessId}`} variant="secondary" className="px-4!">
            <span className="inline-flex items-center gap-2">
              <ArrowLeft aria-hidden="true" className="size-[18px]" />
              Wróć do firmy
            </span>
          </Button>
        </div>
        {selected && (
          <>
            <article aria-label="Wybrana opinia Google" className="min-w-0 rounded-[20px] border border-[#eeeef6] bg-[#faf9fd] p-4 shadow-[0_3px_8px_#24255b0a] sm:p-5">
              <div className="flex flex-wrap items-center gap-4">
                <ReviewAvatar author={reviewAuthor(selected)} large />
                <div className="min-w-0 flex-1">
                  <h3 className="text-xl font-bold wrap-break-word text-[#09090b]">{reviewAuthor(selected)}</h3>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-lg">
                    <ReviewRating value={selected.starRating} />
                    <ReviewDate value={selected.createTime} />
                  </div>
                </div>
                {selected.reviewReply && <RepliedBadge />}
              </div>
              <p className="mt-3 text-base leading-snug whitespace-pre-wrap wrap-break-word text-[#09090b]">{originalComment(selected.comment) || "Ocena bez komentarza"}</p>
            </article>
            {selected.reviewReply ? (
              <section className="rounded-[20px] border border-[#eeeef6] bg-[#faf9fd] p-5 shadow-[0_3px_8px_#24255b0a]">
                <h3 className="text-xl font-bold">Odpowiedź firmy</h3>
                <p className="mt-3 whitespace-pre-wrap wrap-break-word text-[#354364]">{selected.reviewReply.comment}</p>
              </section>
            ) : canReply && <ReplyForm key={selected.reviewId} action={replyToGoogleReview.bind(null, businessId, selected.reviewId)} label="Odpowiedź na opinię" maxLength={4096} />}
          </>
        )}
      </div>
    </div>
  );
}

function reviewAuthor({ reviewer }: GoogleReview) {
  return (!reviewer?.isAnonymous && reviewer?.displayName?.trim()) || "Użytkownik Google";
}

function ReviewAvatar({ author, large = false }: { author: string; large?: boolean }) {
  return (
    <span aria-hidden="true" className={`grid shrink-0 place-items-center rounded-full bg-[#eee8fc] font-semibold text-violet-700 ${large ? "size-14 text-xl" : "size-11"}`}>
      {Array.from(author)[0]?.toUpperCase()}
    </span>
  );
}

function ReviewRating({ value }: { value: string }) {
  const rating = ratings.get(value);
  if (!rating) return null;
  return <span role="img" aria-label={`Ocena ${rating} na 5`} className="text-amber-600">{"★".repeat(rating)}<span className="text-slate-400">{"★".repeat(5 - rating)}</span></span>;
}

function ReviewDate({ value, className = "" }: { value?: string; className?: string }) {
  if (!value || !Number.isFinite(Date.parse(value))) return null;
  return <time dateTime={value} className={`text-sm text-[#465682] ${className}`}>{dateFormat.format(new Date(value))}</time>;
}

function RepliedBadge() {
  return <span className="shrink-0 rounded-full bg-[#d9f5e2] px-2.5 py-1 text-xs font-medium text-green-800">Odpowiedziano</span>;
}
