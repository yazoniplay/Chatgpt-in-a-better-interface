# Better

A cross-platform AI workspace with a redesigned interface for web and Android.

> Better targets feature parity where official APIs, account permissions, and third-party integrations allow it. It cannot access private ChatGPT conversations, internal ChatGPT systems, or every proprietary feature by default.

## Implemented
- Responsive desktop and mobile web workspace, with installable PWA metadata and offline shell fallback for Android browsers.
- Local conversation history: create, open, delete, pin, search, export, and import.
- Streaming AI chat through the OpenAI Responses API when a server-side key is configured.
- Model selector for the current supported model adapter.
- Text and source-code attachments included as message context.
- Settings and visible provider configuration status.
- GitHub Actions lint/build workflow.

## Run locally
Requires Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

Set `OPENAI_API_KEY` in the server environment to enable AI responses. Never use a `NEXT_PUBLIC_` prefix or commit the key. OpenAI API usage is billed separately from a ChatGPT subscription. Sign in with ChatGPT and ChatGPT plan usage are not implemented in this initial release.

### Install on Android

Open the deployed site in Chrome on Android, open the browser menu, and choose **Install app** or **Add to Home screen**. This creates an app-like home-screen experience. A native Play Store package and Capacitor project are not generated yet.

## Roadmap
- Official ChatGPT sign-in / eligible plan usage investigation.
- Supabase authentication and encrypted cloud sync.
- Permissioned tool registry and MCP integrations (GitHub, web search, files, etc.).
- PDF and image attachments, voice, image generation, data analysis.
- Projects, custom instructions, user-controlled memory.
- Import support for ChatGPT data exports.
- Capacitor Android packaging, native file picker/share sheet, testing.
- Security, accessibility, and performance review.

## Security
Keep API keys and OAuth secrets server-side. Use PKCE for public OAuth clients where supported. Request only required scopes and require confirmation for sensitive or destructive tool actions.
