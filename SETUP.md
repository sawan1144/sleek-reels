# Going live: one-time setup

You do these steps yourself (they involve your logins and keys). Claude can walk you through each one.

## 1. GitHub repo
1. Make a free account at github.com (skip if you have one).
2. On this PC, sign in once: `gh auth login` → GitHub.com → HTTPS → "Login with a web browser".
3. Claude creates a **private** repo `sleek-reels` and pushes the code.

## 2. Secrets (GitHub → repo → Settings → Secrets and variables → Actions → New repository secret)
| Name | Value |
|---|---|
| `ELEVENLABS_API_KEY` | Your ElevenLabs key (same one saved on this PC) |
| `IG_ACCESS_TOKEN` | From step 3 |

## 3. Instagram token (Instagram API with Instagram Login)
1. Instagram app → Settings → **Account type and tools** → switch to a **Professional** (Business or Creator) account.
2. Go to developers.facebook.com → **My Apps → Create app** → choose the Instagram use case → app type **Business**.
3. In the app: **Instagram → API setup with Instagram login**.
4. **App roles → Roles → Add Instagram tester** → your account. Accept the invite in Instagram:
   Settings → Website permissions → Apps and websites → **Tester invites**.
5. Back in **API setup with Instagram login** → **Generate token** next to your account.
   Permissions needed: `instagram_business_basic`, `instagram_business_content_publish`.
6. Copy the token into the `IG_ACCESS_TOKEN` secret. Never paste it in chat.

The app can stay in Development mode. It only posts to your own account.

## 4. Instagram token renewal
Instagram tokens expire after 60 days. Every ~50 days, generate a new token (step 3.5) and
update the `IG_ACCESS_TOKEN` secret. An automatic weekly refresh workflow is possible, but it
needs a GitHub token that can rewrite secrets, so it's left out until you decide you want it.

## 5. Hook clips
Put clips in a Google Drive folder, set sharing to **Anyone with the link → Viewer**,
and put the folder link in `config/settings.json` → `hooksDriveFolder`.

## 6. Test
GitHub → **Actions → Daily reel → Run workflow**. A review issue appears with the video;
add the **approved** label to post it.
