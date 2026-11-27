import { openToken, sealToken } from "@/api/token-encryption";

export { openToken as openFacebookValue, sealToken as sealFacebookValue };

export function facebookConfig() {
  const appId = process.env.FACEBOOK_APP_ID;
  const secret = process.env.FACEBOOK_APP_SECRET;
  const redirectUri = process.env.FACEBOOK_REDIRECT_URI;
  const key = process.env.FACEBOOK_TOKEN_KEY;
  if (!appId || !secret || !redirectUri || !key || !/^[a-f0-9]{64}$/i.test(key)) return null;
  return { appId, secret, redirectUri, key: Buffer.from(key, "hex"), configId: process.env.FACEBOOK_LOGIN_CONFIG_ID };
}

async function graphGet(path: string, token?: string): Promise<unknown> {
  const response = await fetch(`https://graph.facebook.com/v27.0/${path}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error("Meta Graph API request failed");
  return response.json();
}

export type FacebookPost = {
  id: string;
  message: string;
  createdAt: string | null;
  commentCount: number | null;
};

function readCount(value: unknown) {
  if (typeof value !== "object" || !value || !("summary" in value)) return null;
  const summary = value.summary;
  if (typeof summary !== "object" || !summary || !("total_count" in summary)) return null;
  const count = summary.total_count;
  return typeof count === "number" && Number.isSafeInteger(count) && count >= 0 ? count : null;
}

const postFields = "id,message,created_time,comments.limit(0).summary(true)";

function parseFacebookPost(post: unknown): FacebookPost | null {
  if (typeof post !== "object" || !post || !("id" in post) || typeof post.id !== "string") return null;
  const date = "created_time" in post && typeof post.created_time === "string" ? post.created_time : null;
  return {
    id: post.id,
    message: "message" in post && typeof post.message === "string" ? post.message.trim() : "",
    createdAt: date && Number.isFinite(Date.parse(date)) ? date : null,
    commentCount: "comments" in post ? readCount(post.comments) : null,
  };
}

function getPageToken(businessId: number, pageId: string, encryptedToken: string) {
  const config = facebookConfig();
  const token = config && openToken(encryptedToken, config.key, `page:${businessId}:${pageId}`);
  if (!token || !/^\d+$/.test(pageId)) throw new Error("Invalid Facebook profile credentials");
  return token;
}

function readCommentItems(edge: unknown): unknown[] {
  return typeof edge === "object" && edge && "data" in edge && Array.isArray(edge.data) ? edge.data : [];
}

function parseFacebookComment(item: unknown) {
  if (typeof item !== "object" || !item || !("id" in item) || typeof item.id !== "string") return null;
  const author = "from" in item ? item.from : null;
  const date = "created_time" in item && typeof item.created_time === "string" ? item.created_time : null;
  return {
    id: item.id,
    authorId: typeof author === "object" && author && "id" in author && typeof author.id === "string" ? author.id : null,
    author: typeof author === "object" && author && "name" in author && typeof author.name === "string" ? author.name : null,
    message: "message" in item && typeof item.message === "string" ? item.message : "",
    createdAt: date && Number.isFinite(Date.parse(date)) ? date : null,
  };
}

export async function readFacebookPost(businessId: number, pageId: string, encryptedToken: string, postId: string, commentLimit: number) {
  if (!/^\d+_\d+$/.test(postId) || !postId.startsWith(`${pageId}_`)) return null;

  const token = getPageToken(businessId, pageId, encryptedToken);
  const commentFields = "id,from{id,name},message,created_time";
  const params = new URLSearchParams({
    fields: `id,message,created_time,comments.filter(toplevel).limit(${commentLimit}).summary(true){${commentFields},comments.limit(10).summary(true){${commentFields}}},reactions.limit(0).summary(true)`,
  });
  const data = await graphGet(`${postId}?${params}`, token);
  const post = parseFacebookPost(data);
  if (!post || post.id !== postId) return null;

  const reactionCount = typeof data === "object" && data && "reactions" in data ? readCount(data.reactions) : null;
  const edge = typeof data === "object" && data && "comments" in data ? data.comments : null;
  const comments = readCommentItems(edge).flatMap((item) => {
    const comment = parseFacebookComment(item);
    if (!comment) return [];
    const replyEdge = typeof item === "object" && item && "comments" in item ? item.comments : null;
    const replies = readCommentItems(replyEdge).map(parseFacebookComment).filter((reply) => reply !== null);
    const replyCount = readCount(replyEdge);
    const canReply = replyCount === replies.length && replies.every((reply) => reply.authorId !== null && reply.authorId !== pageId);
    return [{ ...comment, replies, replyCount, canReply }];
  });
  const paging = typeof edge === "object" && edge && "paging" in edge ? edge.paging : null;
  const hasMoreComments = typeof paging === "object" && paging !== null && "next" in paging && typeof paging.next === "string";
  return { ...post, reactionCount, comments, hasMoreComments };
}

export async function publishFacebookReply(businessId: number, pageId: string, encryptedToken: string, commentId: string, message: string) {
  if (!/^\d+(?:_\d+)?$/.test(commentId)) throw new Error("Invalid Facebook comment ID");
  const token = getPageToken(businessId, pageId, encryptedToken);
  const response = await fetch(`https://graph.facebook.com/v27.0/${commentId}/comments`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: new URLSearchParams({ message }),
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error("Meta Graph API request failed");
}

export async function readFacebookPosts(businessId: number, pageId: string, encryptedToken: string) {
  const token = getPageToken(businessId, pageId, encryptedToken);
  const params = new URLSearchParams({
    fields: postFields,
    limit: "5",
    summary: "total_count",
  });
  const data = await graphGet(`${pageId}/published_posts?${params}`, token);
  if (typeof data !== "object" || !data || !("data" in data) || !Array.isArray(data.data)) {
    throw new Error("Invalid Facebook posts response");
  }

  const posts: FacebookPost[] = [];
  const items: unknown[] = data.data;
  for (const item of items) {
    const post = parseFacebookPost(item);
    if (post) posts.push(post);
  }
  return { posts, totalCount: readCount(data) };
}

export async function readFacebookCommentCount(businessId: number, pageId: string, encryptedToken: string) {
  const token = getPageToken(businessId, pageId, encryptedToken);
  const params = new URLSearchParams({ fields: "id,comments.limit(0).summary(true)", limit: "100" });
  const counts = new Map<string, number>();
  const cursors = new Set<string>();
  for (let batch = 0; batch < 10; batch++) {
    const data = await graphGet(`${pageId}/published_posts?${params}`, token);
    if (typeof data !== "object" || !data || !("data" in data) || !Array.isArray(data.data)) return null;
    for (const item of data.data as unknown[]) {
      const post = parseFacebookPost(item);
      if (!post || post.commentCount === null) return null;
      counts.set(post.id, post.commentCount);
    }

    const paging = "paging" in data ? data.paging : null;
    if (typeof paging !== "object" || !paging || !("next" in paging) || !paging.next) {
      return [...counts.values()].reduce((total, count) => total + count, 0);
    }
    const cursor = "cursors" in paging ? paging.cursors : null;
    const after = typeof cursor === "object" && cursor && "after" in cursor ? cursor.after : null;
    if (typeof after !== "string" || !after || cursors.has(after)) return null;
    cursors.add(after);
    params.set("after", after);
  }
  return null;
}

export async function exchangeFacebookCode(code: string, config: NonNullable<ReturnType<typeof facebookConfig>>) {
  const params = new URLSearchParams({ client_id: config.appId, client_secret: config.secret, redirect_uri: config.redirectUri, code });
  const data = await graphGet(`oauth/access_token?${params}`);
  if (typeof data !== "object" || !data || !("access_token" in data) || typeof data.access_token !== "string" || !data.access_token) {
    throw new Error("Meta did not return a token");
  }
  return data.access_token;
}

type FacebookPage = { id: string; name: string; access_token: string };

function isFacebookPage(page: unknown): page is FacebookPage {
  return typeof page === "object" && page !== null &&
    "id" in page && typeof page.id === "string" && /^\d+$/.test(page.id) &&
    "name" in page && typeof page.name === "string" && Boolean(page.name) &&
    "access_token" in page && typeof page.access_token === "string" && Boolean(page.access_token);
}

export async function listFacebookPages(token: string) {
  const pages: FacebookPage[] = [];
  const params = new URLSearchParams({ fields: "id,name,access_token", limit: "100" });
  for (let batch = 0; batch < 10; batch++) {
    const result = await graphGet(`me/accounts?${params}`, token);
    if (typeof result !== "object" || !result || !("data" in result) || !Array.isArray(result.data)) break;
    for (const page of result.data) if (isFacebookPage(page)) pages.push(page);

    const paging = "paging" in result ? result.paging : null;
    if (typeof paging !== "object" || !paging || !("next" in paging) || !paging.next || !("cursors" in paging)) break;
    const cursors = paging.cursors;
    if (typeof cursors !== "object" || !cursors || !("after" in cursors) || typeof cursors.after !== "string") break;
    params.set("after", cursors.after);
  }
  if (pages.length) return pages;

  const config = facebookConfig();
  if (!config) return [];
  const debug = await graphGet(`debug_token?${new URLSearchParams({ input_token: token })}`, `${config.appId}|${config.secret}`);
  if (typeof debug !== "object" || !debug || !("data" in debug)) return [];
  const data = debug.data;
  if (typeof data !== "object" || !data || !("granular_scopes" in data) || !Array.isArray(data.granular_scopes)) return [];

  const scope = data.granular_scopes.find((item: unknown) =>
    typeof item === "object" && item !== null && "scope" in item && item.scope === "pages_show_list");
  if (!scope || !("target_ids" in scope) || !Array.isArray(scope.target_ids)) return [];

  const ids = [...new Set(scope.target_ids.flatMap((id: unknown) => {
    if (typeof id === "string" && /^\d+$/.test(id)) return [id];
    return typeof id === "number" && Number.isSafeInteger(id) && id > 0 ? [String(id)] : [];
  }))].slice(0, 50);
  const results = await Promise.allSettled(ids.map((id) => graphGet(`${id}?fields=id,name,access_token`, token)));
  return results.flatMap((result) => result.status === "fulfilled" && isFacebookPage(result.value) ? [result.value] : []);
}
