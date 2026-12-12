# AidrAI

Current status: [Technical overview](docs/TECHNICAL.md) · [QA checklist](docs/QA.md) · [Launch plan](docs/LAUNCH.md). The following historical notes may describe superseded features.


Privacy-first browser tools for creators. Version 0.2.

## Included

Twenty-five tools, each localized in English, French and Arabic: image compression, conversion, resizing, thumbnail creation, SRT editing, SRT/WebVTT conversion, teleprompter and reading-time calculator. Additional tools: image inspector, aspect ratio, color converter, contrast checker, word counter, case converter, text cleaner, duplicate and sort lines, slug generator, JSON formatter, CSV/JSON conversion, URL and Base64 encoding, SHA-256 and UUID generation. CSV output prefixes possible spreadsheet formulas with an apostrophe. No third-party runtime, API keys, tracking or backend. Conversion depends on browser image format support; animated images export as a still frame. Subtitle conversion preserves cue times and text, not WebVTT styling, metadata or cue settings. Image compression does not guarantee a smaller output. No translation AI is included.

## Run locally

Serve the repository root with a static server (for example, `python3 -m http.server 8000`). Open http://localhost:8000/. No build step or npm installation.

## Deploy

Cloudflare Pages: connect this GitHub repository; production branch main; framework preset None; leave build command blank; output directory repository root (.). Then configure aidrai.com as a custom domain using the dashboard. DNS and deployment are not configured by this commit. GitHub Pages is suitable for a repository-path preview; canonical and sitemap URLs target the intended custom domain.

## QA

Manual browser checks still required: upload sample JPEG/PNG/WebP; verify output dimensions, format and file size; edit and download SRT and convert both directions; test teleprompter play/pause; reading time; keyboard navigation, mobile RTL and language switch. V2 pure-function smoke tests were run during generation. End-to-end browser tests remain required. Favorites are stored locally.

## Source ownership

No third-party bundled assets or external libraries. No public open-source license has been selected; repository visibility is not itself a license. Do not add secrets or paid services without approval.

Cloudflare Workers static assets are configured in `wrangler.jsonc`; the connected Git repository deploys using `npx wrangler deploy`.

## AI Studio authentication (phase 1)

Seven planned AI tools are listed in EN/FR/AR. No inference models, credits or payment processing are enabled. Existing tools remain public. The Worker protects all /api/ai/* routes and returns 401 without a valid session (503 until configured). Do not enable inference until server-side quotas, abuse protection, model licenses, moderation and updated privacy disclosures are reviewed.

Create a Google OAuth web client for the production origin https://aidrai.com, callback https://aidrai.com/api/auth/callback, and configure GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET and SESSION_SECRET (at least 32 random bytes of entropy, encoded as a string) as Cloudflare Worker secrets via the dashboard. Never commit secrets. Use a separate client and origin for staging. Google OAuth state and PKCE are used; sessions are signed, HttpOnly and Secure, expire after 8 hours, and contain only the Google subject identifier. Sign-out clears the browser cookie; centralized revocation is not yet implemented. No credentials were provisioned by this commit. Test OAuth end-to-end, including invalid state, expired sessions and logout, before enabling inference. The existing static assets ignore list excludes worker/.

## Text AI beta

Workers AI binding AI and SQLite Durable Object AI_QUOTA are declared in Wrangler. Five attempts per Google account, 40 per site daily (UTC), 2,000 characters input and 350 output tokens. Failed inference attempts count to prevent abuse. Keep the Workers account on Free; limits do not guarantee account-wide billing ceilings on paid plans. The other four AI tools remain disabled. Test deployment, authentication, model availability, quota concurrency and content safety before public launch. No payment or purchased credits.

Text AI update: uses Gemma 4 26B A4B; accepts chat-completion response shape. Failed inference refunds personal credits, but counts toward global attempt cap (40/day). Existing daily usage remains intact. Deployment and live model tests required.

## Dedicated Chat

Localized /en/chat/, /ar/chat/, /fr/chat/ interfaces. Chat history is retained in tab memory only and up to three previous exchanges (6,500 characters) are sent with each new message. The existing daily quota is shared across tools. No persistent cloud conversation history or streaming is implemented. Privacy policy retains provider disclosure. Browser and live inference tests required.

Dedicated multilingual workspaces for writer, summarizer and WAV transcription. Image tools have explicitly labeled coming-soon pages; no inference or credit charges for these. Existing API and limits unchanged. Browser and live tests pending.

Image beta: FLUX.1 Schnell via existing Workers AI binding, age-appropriate prompt screening (not a complete safety guarantee), shared quota plus five image attempts per site/day. Local BiRefNet Lite and Swin2SR x4 via pinned Transformers.js CDN; local tools require login in UI, do not consume credits, and download models from HF. Upscaling input normalized to max 512px for memory; background input max 1600px. Browser compatibility, exact model revisions/licensing, output safety and live inference still require verification before public launch.

Account UI: common header reads server session, dashboard displays actual remaining daily credits and used credits; no additional profile scopes or persistent history. Home advertises quota-limited free AI tools. Google OAuth callback supports allowlisted workspace destinations. Browser and deployment testing required.

Cloud image update: replaces browser models with IMAGES binding (BiRefNet foreground segmentation and ESRGAN generate upscaling). Shared daily quota, one credit per successful transform, failed transforms refund personal quota while global attempts remain counted. Maximum 5 MB input; 4096px per side and 16 megapixels output for upscaling. No local model download. Test live binding and output before public launch.
