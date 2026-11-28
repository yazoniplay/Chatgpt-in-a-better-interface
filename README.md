# Better

Better is a web-first workspace with an installable Android-friendly PWA. It is designed to provide a cleaner ChatGPT-style interface while using only integrations that are genuinely supported.

## Run locally

Requires Node.js 22 or newer.

```bash
npm install
npm run dev
```

Open the local URL printed by Next.js.

## Web and Android

- The web app runs in a modern browser.
- The PWA manifest and service worker allow installation on supported Android devices through the browser's **Add to Home screen** or **Install app** option.
- Conversation history is stored locally in the browser.
- Export and import conversation backups are supported.

## AI provider status

**AI replies are not connected in this release.** Better does not require an OpenAI API key, does not collect ChatGPT passwords or session cookies, and does not pretend that a ChatGPT account is connected.

OpenAI's current ChatGPT plan-usage authorization is not generally available for a browser-only website or Android PWA. Better will only add subscription-backed AI if an officially supported authorization and runtime path is available for those platforms. It will not proxy a user's ChatGPT session through an unofficial endpoint.

## Implemented

- Responsive web and mobile interface.
- Installable PWA shell.
- Local conversation history: create, open, delete, pin, search, export, and import.
- Text and source-code file attachment preview/context preparation.
- GitHub Actions lint and build workflow.

## Not implemented yet

- AI responses and model selection.
- ChatGPT subscription sign-in/plan usage for web or Android.
- Existing ChatGPT conversation or memory import.
- Cloud conversation sync.
- GitHub and other MCP integrations.
- PDF/image attachments, voice, image generation, data analysis, projects, and custom instructions.

## Security

- Never enter your ChatGPT password or session cookies into Better.
- No hidden API-key requirement.
- No shared server proxy for ChatGPT plan usage.
- Integrations must use documented authorization and explicit user permission.
