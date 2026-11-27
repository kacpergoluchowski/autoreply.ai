import { openToken } from "@/api/token-encryption";

export { openToken as openGoogleValue, sealToken as sealGoogleValue } from "@/api/token-encryption";

export type GoogleReview = {
  reviewId: string;
  reviewer?: { displayName?: string; isAnonymous?: boolean };
  starRating: string;
  comment?: string;
  createTime?: string;
  reviewReply?: { comment: string };
};

export class GoogleReviewsError extends Error {
  constructor(readonly reason: "api-disabled" | "reconnect" | "unavailable") {
    super(reason);
  }
}

async function getGoogleReviewAccess(businessId: number, location: string, encryptedToken: string) {
  const config = googleConfig();
  if (!config || !/^locations\/\d+$/.test(location)) throw new Error("Invalid Google profile configuration");

  const value = openToken(encryptedToken, config.key, `google:${businessId}:${location}`);
  if (!value) throw new Error("Invalid Google profile token");
  const { account, refreshToken } = JSON.parse(value);
  if (typeof account !== "string" || !/^accounts\/\d+$/.test(account) ||
      typeof refreshToken !== "string" || !refreshToken) throw new Error("Invalid Google profile credentials");

  const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    body: new URLSearchParams({
      client_id: config.clientId, client_secret: config.clientSecret,
      grant_type: "refresh_token", refresh_token: refreshToken,
    }),
    cache: "no-store", redirect: "error", signal: AbortSignal.timeout(8000),
  });
  if (!tokenResponse.ok) {
    const data = await tokenResponse.json().catch(() => null);
    console.warn("Google token refresh failed", tokenResponse.status);
    throw new GoogleReviewsError(data?.error === "invalid_grant" ? "reconnect" : "unavailable");
  }
  const { access_token: accessToken } = await tokenResponse.json();
  if (typeof accessToken !== "string" || !accessToken) throw new Error("Missing Google access token");

  return { url: `https://mybusiness.googleapis.com/v4/${account}/${location}/reviews`, accessToken };
}

export async function publishGoogleReviewReply(businessId: number, location: string, encryptedToken: string, reviewId: string, comment: string) {
  if (!/^[\w=-]{1,512}$/.test(reviewId)) throw new Error("Invalid Google review ID");
  const { url, accessToken } = await getGoogleReviewAccess(businessId, location, encryptedToken);
  const reviewUrl = `${url}/${encodeURIComponent(reviewId)}`;
  const options = {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store", redirect: "error",
  } as const;
  const review = await fetch(reviewUrl, { ...options, signal: AbortSignal.timeout(8000) });
  if (!review.ok) throw new Error("Google review request failed");
  const data: GoogleReview = await review.json();
  if (data.reviewReply) return false;

  const reply = await fetch(`${reviewUrl}/reply`, {
    ...options,
    method: "PUT",
    headers: { ...options.headers, "Content-Type": "application/json" },
    body: JSON.stringify({ comment }),
    signal: AbortSignal.timeout(8000),
  });
  if (!reply.ok) throw new Error("Google reply request failed");
  return true;
}

export async function readGoogleReviews(businessId: number, location: string, encryptedToken: string) {
  const access = await getGoogleReviewAccess(businessId, location, encryptedToken);
  const url = new URL(`${access.url}?pageSize=50`);
  const reviews = new Map<string, GoogleReview>();
  const seenTokens = new Set<string>();
  while (true) {
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${access.accessToken}` },
      cache: "no-store", redirect: "error", signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) {
      const data = await response.json().catch(() => null);
      const disabled = Array.isArray(data?.error?.details) &&
        data.error.details.some((detail: { reason?: string; metadata?: { service?: string } } | null) =>
          detail?.reason === "SERVICE_DISABLED" && detail.metadata?.service === "mybusiness.googleapis.com");
      console.warn("Google reviews request failed", response.status, disabled ? "SERVICE_DISABLED" : "");
      throw new GoogleReviewsError(disabled ? "api-disabled" : "unavailable");
    }
    const data: { reviews?: GoogleReview[]; nextPageToken?: string } = await response.json();
    for (const review of data.reviews ?? []) {
      if (!reviews.has(review.reviewId)) reviews.set(review.reviewId, review);
    }
    if (!data.nextPageToken) return [...reviews.values()];
    if (seenTokens.has(data.nextPageToken)) throw new GoogleReviewsError("unavailable");
    seenTokens.add(data.nextPageToken);
    url.searchParams.set("pageToken", data.nextPageToken);
  }
}

export function googleConfig() {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const redirectUri = process.env.GOOGLE_REDIRECT_URI;
  const key = process.env.GOOGLE_TOKEN_KEY;
  if (!clientId || !clientSecret || !redirectUri || !key || !/^[a-f0-9]{64}$/i.test(key)) return null;
  return { clientId, clientSecret, redirectUri, key: Buffer.from(key, "hex") };
}

export async function exchangeGoogleCode(code: string, config: NonNullable<ReturnType<typeof googleConfig>>, verifier: string) {
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    body: new URLSearchParams({
      client_id: config.clientId, client_secret: config.clientSecret, redirect_uri: config.redirectUri,
      grant_type: "authorization_code", code, code_verifier: verifier,
    }),
    cache: "no-store", redirect: "error", signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error("Google token exchange failed");
  const data = await response.json();
  if (!data || typeof data.access_token !== "string" || typeof data.refresh_token !== "string" ||
      !data.access_token || !data.refresh_token) throw new Error("Missing Google tokens");
  return { accessToken: data.access_token as string, refreshToken: data.refresh_token as string };
}

async function* googleItems(url: URL, field: "accounts" | "locations", token: string) {
  for (let page = 0; page < 20; page++) {
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store", redirect: "error", signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error("Google Business Profile request failed");
    const data = await response.json();
    const items: { name?: string; title?: string }[] = data[field] ?? [];
    yield* items;
    if (typeof data.nextPageToken !== "string" || !data.nextPageToken) return;
    url.searchParams.set("pageToken", data.nextPageToken);
  }
  throw new Error("Too many Google Business Profile pages");
}

export async function listGoogleLocations(token: string) {
  const accounts = new URL("https://mybusinessaccountmanagement.googleapis.com/v1/accounts");
  const locations = new Map<string, { id: string; account: string; name: string }>();
  for await (const account of googleItems(accounts, "accounts", token)) {
    if (typeof account.name !== "string" || !/^accounts\/\d+$/.test(account.name)) continue;
    const url = new URL(`https://mybusinessbusinessinformation.googleapis.com/v1/${account.name}/locations?readMask=name,title&pageSize=100`);
    for await (const location of googleItems(url, "locations", token)) {
      if (typeof location.name !== "string" || !/^locations\/\d+$/.test(location.name) ||
          typeof location.title !== "string" || !location.title || locations.has(location.name)) continue;
      locations.set(location.name, { id: location.name, account: account.name, name: location.title });
    }
  }
  return [...locations.values()];
}
