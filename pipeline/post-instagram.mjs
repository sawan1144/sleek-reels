#!/usr/bin/env node
/**
 * Publish a reel with the Instagram API (Instagram Login), uploading the file directly.
 *
 *   node pipeline/post-instagram.mjs --video output/<run>/reel.mp4 --caption output/<run>/caption.txt
 *
 * Needs IG_ACCESS_TOKEN (long-lived token for a Business/Creator account). IG_USER_ID is optional.
 * Prints {"mediaId", "permalink"} on success.
 */
import { readFileSync, statSync } from "node:fs";
import { parseArgs } from "node:util";

const { values: args } = parseArgs({
  options: {
    video: { type: "string" },
    // Public https URL of the same video. Instagram Login API accounts must post this way:
    // Instagram downloads the file itself (direct uploads are rejected).
    "video-url": { type: "string" },
    caption: { type: "string" },
    // Trial reel: shown to non-followers first. MANUAL = you share it from the app; SS_PERFORMANCE = auto-shared if it does well.
    trial: { type: "string" },
    "dry-run": { type: "boolean", default: false },
  },
});
if (!args.video || !args.caption) throw new Error("Usage: --video <file> --caption <file>");

const token = process.env.IG_ACCESS_TOKEN;
if (!token) throw new Error("IG_ACCESS_TOKEN is not set");
const version = process.env.IG_API_VERSION ?? "v23.0";
const API = `https://graph.instagram.com/${version}`;
const log = (...a) => console.error("[instagram]", ...a);

async function call(method, url, params = {}) {
  const u = new URL(url);
  for (const [k, v] of Object.entries(params)) u.searchParams.set(k, v);
  u.searchParams.set("access_token", token);
  const res = await fetch(u, { method });
  const body = await res.json();
  if (!res.ok || body.error) throw new Error(`${method} ${u.pathname} failed: ${JSON.stringify(body.error ?? body)}`);
  return body;
}

const me = await call("GET", `${API}/me`, { fields: "user_id,username" });
const userId = process.env.IG_USER_ID ?? me.user_id;
log(`account: @${me.username}`);

const caption = readFileSync(args.caption, "utf8").trim();
const size = statSync(args.video).size;
if (args["dry-run"]) {
  log(`dry run: would upload ${(size / 1e6).toFixed(1)} MB with a ${caption.length}-char caption`);
  process.exit(0);
}

const reelOpts = args.trial
  ? { trial_params: JSON.stringify({ graduation_strategy: args.trial.toUpperCase() }) }
  : { share_to_feed: "true" };
if (args.trial) log(`trial reel (graduation: ${args.trial.toUpperCase()})`);

let container;
if (args["video-url"]) {
  // 1. Instagram fetches the video from a public URL.
  container = await call("POST", `${API}/${userId}/media`, {
    media_type: "REELS",
    video_url: args["video-url"],
    ...reelOpts,
    caption,
  });
  log(`container ${container.id} (fetching ${args["video-url"]})`);
} else {
  // 1. Resumable upload (Instagram API with Facebook Login accounts).
  container = await call("POST", `${API}/${userId}/media`, {
    media_type: "REELS",
    upload_type: "resumable",
    ...reelOpts,
    caption,
  });
  log(`container ${container.id}`);
  const upload = await fetch(container.uri ?? `https://rupload.facebook.com/ig-api-upload/${version}/${container.id}`, {
    method: "POST",
    headers: { Authorization: `OAuth ${token}`, offset: "0", file_size: String(size) },
    body: readFileSync(args.video),
  });
  const uploadBody = await upload.json().catch(() => ({}));
  if (!upload.ok || uploadBody.success === false) throw new Error(`upload failed: ${upload.status} ${JSON.stringify(uploadBody)}`);
  log(`uploaded ${(size / 1e6).toFixed(1)} MB`);
}

// 3. Wait for Instagram to process it.
const deadline = Date.now() + 15 * 60 * 1000;
for (;;) {
  const { status_code, status } = await call("GET", `${API}/${container.id}`, { fields: "status_code,status" });
  if (status_code === "FINISHED") break;
  if (status_code === "ERROR" || status_code === "EXPIRED") throw new Error(`processing failed: ${status}`);
  if (Date.now() > deadline) throw new Error("timed out waiting for Instagram to process the video");
  log(`processing… (${status_code})`);
  await new Promise((r) => setTimeout(r, 10_000));
}

// 4. Publish.
const published = await call("POST", `${API}/${userId}/media_publish`, { creation_id: container.id });
const { permalink } = await call("GET", `${API}/${published.id}`, { fields: "permalink" });
log(`published: ${permalink}`);
console.log(JSON.stringify({ mediaId: published.id, permalink }));
