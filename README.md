# Better

A cross-platform AI workspace with a redesigned interface for web and Android, plus a local desktop runtime for official ChatGPT plan usage.

> Better targets feature parity where official APIs, account permissions, and third-party integrations allow it. It cannot access private ChatGPT conversations, internal ChatGPT systems, or every proprietary feature by default.

## ChatGPT plan connection

Better uses OpenAI's official Sign in with ChatGPT open-source local runtime. Eligible ChatGPT Plus and Pro users can authorize eligible Responses API requests with their ChatGPT plan, without an OpenAI API key. The user must explicitly approve plan usage.

**The plan connection runs locally in the Better desktop app.** Better does not send OAuth tokens to a hosted server. Credentials are stored in the operating system's secure credential store. The browser/PWA-only build does not request or store ChatGPT credentials and cannot make plan-backed AI requests by itself.

The official SIWC local SDK source and its license are included under `vendor/siwc-local`. Review the upstream [OpenAI Sign in with ChatGPT DevKit](https://github.com/openai/sign-in-with-chatgpt-devkit) and its license before redistributing.

### Run locally

Requires Node.js 22 or newer.

```bash
npm install
npm run desktop
```

This builds the static Better interface, compiles the local SIWC runtime, and opens the Electron desktop app. Select **Settings → Continue with ChatGPT**, sign in through the system browser, and approve ChatGPT plan usage. Better then discovers the models available to that connection.

On Linux, Better requires an OS-backed Electron safeStorage backend such as GNOME Keyring or KWallet. It deliberately refuses Electron's insecure `basic_text` backend.

### Web and Android

The web/PWA interface can be hosted as a static site and supports local browser chat-history storage and import/export. It does not proxy ChatGPT plan usage from a remote server. To use ChatGPT plan usage, run Better in its local desktop runtime. A native Android implementation of the local OAuth/credential runtime is not included yet; Android PWA currently provides the interface and local conversation features only.

## Implemented
- Responsive desktop and mobile web workspace.
- Installable PWA shell.
- Local conversation history: create, open, delete, pin, search, export, and import.
- Official local ChatGPT plan runtime in Electron, using OAuth/PKCE and the Responses API.
- Account connection state and dynamically discovered model list.
- Streaming responses through a trusted main-process IPC bridge.
- Text and source-code attachments included as message context.
- GitHub Actions lint/build workflow.

## Not implemented yet
- Access to existing ChatGPT conversations or memories (SIWC does not grant this).
- Native Android OAuth and secure credential runtime.
- Cloud conversation sync.
- GitHub and other MCP integrations.
- PDF/image attachments, voice, image generation, data analysis, projects, and custom instructions.

## Security
- Never ask users for their ChatGPT password or session cookies.
- OAuth credentials stay in the local main process and are never exposed to the renderer.
- Do not use a remote server as a shared ChatGPT-plan proxy.
- Keep the SIWC runtime's OS-backed encryption requirement enabled.
- Require explicit user approval for sensitive tool actions.
