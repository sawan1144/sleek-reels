#!/usr/bin/env node
/**
 * Read-only: pull performance for recent reels (counts, insights, comment text) into reel-stats.json.
 * Needs IG_ACCESS_TOKEN. Posts nothing.
 */
import { writeFileSync } from "node:fs";

const token = process.env.IG_ACCESS_TOKEN;
if (!token) throw new Error("IG_ACCESS_TOKEN is not set");
const API = `https://graph.instagram.com/${process.env.IG_API_VERSION ?? "v23.0"}`;

async function get(path, params = {}) {
  const u = new URL(`${API}/${path}`);
  for (const [k, v] of Object.entries(params)) u.searchParams.set(k, v);
  u.searchParams.set("access_token", token);
  const body = await (await fetch(u)).json();
  return body;
}

const me = await get("me", { fields: "user_id,username,followers_count,media_count" });
const media = await get(`${me.user_id}/media`, { fields: "id,caption,media_type,media_product_type,permalink,timestamp,like_count,comments_count", limit: "50" });
const METRICS = ["views", "reach", "likes", "comments", "shares", "saved", "total_interactions", "ig_reels_avg_watch_time", "ig_reels_video_view_total_time"];

const out = { account: { username: me.username, followers: me.followers_count, media: me.media_count }, reels: [] };
for (const m of media.data ?? []) {
  const insights = {};
  for (const metric of METRICS) {
    const r = await get(`${m.id}/insights`, { metric });
    insights[metric] = r.data?.[0]?.values?.[0]?.value ?? r.data?.[0]?.total_value?.value ?? (r.error ? `error: ${r.error.message.slice(0, 80)}` : null);
  }
  const comments = m.comments_count ? (await get(`${m.id}/comments`, { fields: "text,timestamp,like_count", limit: "50" })).data ?? [] : [];
  out.reels.push({ id: m.id, permalink: m.permalink, timestamp: m.timestamp, type: m.media_product_type, likes: m.like_count, comments_count: m.comments_count, caption: (m.caption ?? "").slice(0, 160), insights, comments: comments.map((c) => ({ text: c.text, at: c.timestamp, likes: c.like_count })) });
}
writeFileSync("reel-stats.json", JSON.stringify(out, null, 2));
console.log(`account @${out.account.username}: ${out.account.followers} followers, ${out.reels.length} posts read`);
