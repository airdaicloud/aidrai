# AidrAI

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
