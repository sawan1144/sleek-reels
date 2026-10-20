# sleek-reels

Daily "hook → interrupt → promo" Instagram reels for **sleek.studio**, built and posted by GitHub Actions.

```
hook clip (Drive) ──► WhisperX finds the cliffhanger ──► trimmed hook
                                                         │
                                         freeze + glitch + "WAIT!" (Remotion, ElevenLabs SFX)
                                                         │
promo script ──► ElevenLabs voice + word timings ──► HyperFrames promo scene ──► Remotion captions
                                                         │
                                                  reel.mp4 + caption
                                                         │
                         approve mode: GitHub issue → add "approved" label → Instagram
                         auto mode: straight to Instagram
```

## Everyday control

| Want to… | Do this |
|---|---|
| Add hook clips | Drop them in the Google Drive folder (≤ 50 clips) |
| Force a cut point for a clip | Add it to `library/hooks.json`: `{ "clip.mp4": { "cutAt": 12.4 } }` |
| Edit promo scripts, captions, hashtags | `config/promos.json` |
| Change colors, handle, name | `config/brand.json` |
| Change voice, hook length, approve/auto | `config/settings.json` |
| Change posting time | `cron` in `.github/workflows/daily-reel.yml` (UTC) |
| Make a reel right now | GitHub → Actions → **Daily reel** → **Run workflow** |
| Approve a reel | Open its issue, add the **approved** label |

## GitHub secrets

| Secret | What |
|---|---|
| `ELEVENLABS_API_KEY` | ElevenLabs key (TTS, sound effects) |
| `IG_ACCESS_TOKEN` | Long-lived Instagram token (Business/Creator account) |

## Local commands

```bash
npm run make-reel              # build one reel into output/<run>/
node pipeline/make-test-hook.mjs   # placeholder hook clip for testing
npm run studio                 # Remotion Studio (needs work/<run> as public dir)
npx hyperframes preview hyperframes/promo   # tweak the promo animation
```
