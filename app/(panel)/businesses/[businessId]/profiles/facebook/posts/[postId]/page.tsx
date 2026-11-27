import { ArrowDown, ArrowLeft, ExternalLink } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getSessionUserId } from "@/api/auth/session";
import { getFacebookProfile } from "@/api/channel-profiles";
import { readFacebookPost } from "@/api/facebook";
import { ReplyForm } from "@/features/businesses/reply-form";
import { replyToFacebookComment } from "@/features/businesses/reply-to-facebook-comment";

const postActionClass = "flex min-h-12 w-fit cursor-pointer items-center gap-2 rounded-[14px] border border-[#dddfee] bg-[#faf9fd] px-4 text-sm font-semibold text-[#354364] shadow-sm hover:bg-[#f4efff] focus-visible:outline-2 focus-visible:outline-violet-600";

const commentDateFormat = new Intl.DateTimeFormat("pl-PL", {
  day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Warsaw",
});

const replyMessages = new Map([
  ["sent", "Odpowiedź została wysłana."],
  ["invalid", "Wpisz odpowiedź o długości od 1 do 2000 znaków."],
  ["unavailable", "Ten komentarz nie jest już dostępny do odpowiedzi."],
  ["error", "Nie udało się potwierdzić wysłania. Sprawdź odpowiedzi przed ponowną próbą."],
]);

export default async function FacebookPostPage({ params, searchParams }: {
  params: Promise<{ businessId: string; postId: string }>;
  searchParams: Promise<{ comments?: string | string[]; reply?: string | string[]; selected?: string | string[] }>;
}) {
  const userId = await getSessionUserId();
  if (userId === null) redirect("/login");

  const { businessId, postId } = await params;
  const id = Number(businessId);
  if (!/^\d{1,10}$/.test(businessId) || id < 1 || id > 2147483647) notFound();

  const profile = await getFacebookProfile(userId, id);
  if (!profile?.pageId || !profile.encryptedToken) notFound();

  const { comments, reply, selected } = await searchParams;
  const replyMessage = typeof reply === "string" ? replyMessages.get(reply) : undefined;
  const limit = typeof comments === "string" && /^\d{1,3}$/.test(comments)
    ? Math.min(100, Math.max(5, Number(comments)))
    : 5;
  const post = await readFacebookPost(id, profile.pageId, profile.encryptedToken, postId, limit).catch(() => undefined);
  if (post === null) notFound();
  if (!post) return <p className="mt-4 text-[#354364]">Nie udało się pobrać posta z Facebooka.</p>;

  const selectedComment = post.comments.find((comment) => comment.id === selected) ?? post.comments[0];
  const facebookUrl = `https://www.facebook.com/${profile.pageId}/posts/${post.id.split("_")[1]}`;

  return (
    <div className="mt-7 grid items-start gap-5 xl:grid-cols-[minmax(0,1.07fr)_minmax(0,1fr)]">
      <section aria-labelledby="facebook-post-content" className="min-w-0 rounded-[20px] border border-white/45 bg-[#612cf6] bg-[radial-gradient(ellipse_at_top_left,#a058fc,transparent_55%),radial-gradient(ellipse_at_bottom_right,#a058fc,transparent_55%),linear-gradient(180deg,#ffffff26,transparent_40%)] p-5 text-white shadow-[inset_0_1px_0_#ffffff73,0_8px_24px_#612cf640] xl:col-span-2">
        <h2 id="facebook-post-content" className="text-xl font-bold tracking-tight">Treść posta</h2>
        <p className="mt-3 whitespace-pre-wrap wrap-break-word">
          {post.message?.trim() ? post.message : "Post bez tekstu."}
        </p>
      </section>
      <div className="grid min-w-0 gap-5">
        <section id="komentarze" className="rounded-[20px] border border-[#eeeef6] bg-[#faf9fd] p-5 shadow-[0_3px_8px_#24255b0a]">
          <h2 className="text-xl font-bold tracking-tight text-[#09090b] sm:text-2xl">
            Komentarze{post.commentCount !== null && ` (${post.commentCount})`}
          </h2>
          {post.comments.length === 0 ? (
            <p className="mt-4 text-[#354364]">{post.commentCount === 0 ? "Brak komentarzy." : "Brak dostępnych komentarzy."}</p>
          ) : (
            <ul aria-label="Komentarze Facebooka" className="mt-5 max-h-[60dvh] divide-y divide-[#eeeef6] overflow-y-auto overscroll-y-contain [scrollbar-gutter:stable]">
              {post.comments.map(({ id: commentId, author, message, createdAt, replies }) => (
                <li key={commentId}>
                  <Link
                    href={`?comments=${limit}&selected=${encodeURIComponent(commentId)}#wybrany-komentarz`}
                    aria-current={selectedComment?.id === commentId ? "true" : undefined}
                    prefetch={false}
                    className="flex min-h-[90px] items-center gap-4 rounded-[14px] border border-transparent px-3 py-4 hover:bg-[#f4efff] focus-visible:outline-2 focus-visible:outline-violet-600 aria-current:border-[#a98aff] aria-current:bg-[#f0eafa]"
                  >
                    <CommentAvatar author={author} />
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-baseline justify-between gap-x-3 text-[#09090b]">
                        <span className="font-bold wrap-break-word">{author || "Użytkownik Facebooka"}</span>
                        {createdAt && <time dateTime={createdAt} className="text-sm text-[#465682]">{commentDateFormat.format(new Date(createdAt))}</time>}
                      </span>
                      <span className="mt-1 block truncate text-sm text-[#354364]">{message || "Komentarz bez tekstu"}</span>
                    </span>
                  {replies.length > 0 && <span className="rounded-full bg-[#d9f5e2] px-2.5 py-1 text-xs text-[#076548]">Odpowiedzi</span>}
                </Link>
              </li>
            ))}
          </ul>
        )}
        {post.hasMoreComments && limit < 100 && (
          <Link
            href={`?comments=${limit + 5}${selectedComment ? `&selected=${encodeURIComponent(selectedComment.id)}` : ""}#komentarze`}
            prefetch={false}
            scroll={false}
            className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-violet-200 px-4 py-2 text-sm font-medium text-violet-700 hover:bg-violet-50 focus-visible:outline-2"
          >
            Pokaż więcej komentarzy
            <ArrowDown aria-hidden="true" className="size-4" />
          </Link>
        )}
      </section>
    </div>

    <aside className="grid min-w-0 gap-3">
      <div className="flex flex-wrap items-start justify-end gap-2">
        <Link href={`/businesses/${id}/profiles/facebook`} className={postActionClass}>
          <ArrowLeft aria-hidden="true" className="size-[18px]" />
          Wróć do profilu
        </Link>
        <a href={facebookUrl} className={postActionClass}>
          <ExternalLink aria-hidden="true" className="size-[18px]" />
          Otwórz post na Facebooku
        </a>
      </div>
      {selectedComment && (() => {
        const { id: commentId, author, message, createdAt, replies, replyCount, canReply } = selectedComment;
        return (
          <>
            <article id="wybrany-komentarz" aria-label="Wybrany komentarz" className="rounded-[20px] border border-[#eeeef6] bg-[#faf9fd] p-5 shadow-[0_3px_8px_#24255b0a]">
              {replyMessage && <p role="status" className="mb-3 text-sm text-[#354364]">{replyMessage}</p>}
              <div className="flex items-center gap-4">
                <CommentAvatar author={author} large />
                <div className="min-w-0">
                  <h2 className="text-xl font-bold wrap-break-word text-[#09090b]">{author || "Użytkownik Facebooka"}</h2>
                  {createdAt && <time className="text-sm text-[#465682]" dateTime={createdAt}>{commentDateFormat.format(new Date(createdAt))}</time>}
                </div>
              </div>
              <p className="mt-3 whitespace-pre-wrap wrap-break-word text-[#09090b]">{message || "Komentarz bez tekstu"}</p>
            </article>
              {replies.length > 0 && (
                <section className="rounded-[20px] border border-[#eeeef6] bg-[#faf9fd] p-5 shadow-[0_3px_8px_#24255b0a]">
                  <h3 className="text-xl font-bold">Odpowiedzi</h3>
                  <ul className="mt-2 grid gap-2">
                    {replies.map((reply) => (
                      <li key={reply.id} className="rounded-xl bg-[#f3effa] p-3">
                        <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                          <p className="font-semibold wrap-break-word text-[#09090b]">{reply.author || "Użytkownik Facebooka"}</p>
                          {reply.createdAt && (
                            <time className="text-sm text-[#465682]" dateTime={reply.createdAt}>
                              {commentDateFormat.format(new Date(reply.createdAt))}
                            </time>
                          )}
                        </div>
                        <p className="whitespace-pre-wrap wrap-break-word text-[#354364]">{reply.message || "Odpowiedź bez tekstu"}</p>
                      </li>
                    ))}
                  </ul>
                  {replyCount !== null && replyCount > replies.length && (
                    <p className="mt-2 text-sm text-[#465682]">Wyświetlono {replies.length} z {replyCount} odpowiedzi.</p>
                  )}
                </section>
              )}
              {profile.role === "owner" && canReply && (
                <ReplyForm
                  key={commentId}
                  action={replyToFacebookComment.bind(null, id, postId, commentId, limit)}
                  label="Odpowiedź na komentarz"
                  maxLength={2000}
                />
              )}
            </>
          );
        })()}
      </aside>
    </div>
  );
}

function CommentAvatar({ author, large = false }: { author?: string | null; large?: boolean }) {
  const initials = author?.trim().split(/\s+/, 2).map((word) => Array.from(word)[0]).join("").toUpperCase() || "?";
  return (
    <span aria-hidden="true" className={`grid shrink-0 place-items-center rounded-full bg-[#eee8fc] font-semibold text-violet-800 ${large ? "size-14 text-lg" : "size-11 text-sm"}`}>
      {initials}
    </span>
  );
}
