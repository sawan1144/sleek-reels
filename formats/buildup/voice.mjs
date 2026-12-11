// Shared voice for build-up reels: "Jeremy - Friendly Guy Next Door" on ElevenLabs v3 "creative".
// Scripts use v3 audio tags ([excited], [chuckles], [whispers]...) to steer delivery; tags never show as captions.
export const VOICE = { voiceId: "snODv2VnG1inLn1Ba0dk", model: "eleven_v4", stability: 0, similarityBoost: 0.8, style: 0 };
export const isTag = (s) => /^\[[^\]]*\]$/.test(s.trim());
export const scriptText = (script) => script.beats.map((b) => b.say).join(" ");
