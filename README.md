# AidrAI

Privacy-first browser tools for creators. Version 0.1.

## Included

Eight tools, each localized in English, French and Arabic: image compression, conversion, resizing, thumbnail creation, SRT editing, SRT/WebVTT conversion, teleprompter and reading-time calculator. No third-party runtime, API keys, tracking or backend. Conversion depends on browser image format support; animated images export as a still frame. Subtitle conversion preserves cue times and text, not WebVTT styling, metadata or cue settings. Image compression does not guarantee a smaller output. No translation AI is included.

## Run locally

Serve the repository root with a static server (for example, `python3 -m http.server 8000`). Open http://localhost:8000/. No build step or npm installation.

## Deploy

Cloudflare Pages: connect this GitHub repository; production branch main; framework preset None; leave build command blank; output directory repository root (.). Then configure aidrai.com as a custom domain using the dashboard. DNS and deployment are not configured by this commit. GitHub Pages is suitable for a repository-path preview; canonical and sitemap URLs target the intended custom domain.

## QA

Manual browser checks still required: upload sample JPEG/PNG/WebP; verify output dimensions, format and file size; edit and download SRT and convert both directions; test teleprompter play/pause; reading time; keyboard navigation, mobile RTL and language switch. The initial implementation includes no automated browser test suite.

## Source ownership

No third-party bundled assets or external libraries. No public open-source license has been selected; repository visibility is not itself a license. Do not add secrets or paid services without approval.
