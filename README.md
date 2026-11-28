# Better

A cross-platform AI workspace with a redesigned interface for web and Android.

> The goal is broad ChatGPT feature parity where official APIs, account permissions, and third-party integrations allow it. This project does not claim access to private ChatGPT conversations, internal ChatGPT systems, or every proprietary feature.

## Product principles

- Build real functionality, not decorative controls.
- Keep the interface responsive across desktop, tablet, and Android.
- Treat integrations as modular, permissioned connections.
- Clearly disclose capabilities that require separate API access or approval.
- Never store provider secrets in browser code or mobile bundles.

## Current status

The first milestone establishes the Next.js interface shell and responsive design system. The chat composer is a visual preview; no AI provider is connected yet.

## Planned architecture

- **Web:** Next.js, React, TypeScript.
- **Android:** Capacitor wrapper around the shared responsive application, with native bridges added only where needed.
- **Accounts and app data:** Supabase Auth and Postgres, subject to configuration.
- **AI providers:** Provider adapter layer. Investigate OpenAI Sign in with ChatGPT / ChatGPT plan usage for eligible open-source local clients; use the OpenAI API or other providers where appropriate.
- **Tools:** Modular tool registry with MCP support, OAuth per integration, explicit user approval for sensitive actions.
- **Conversation storage:** App-owned conversation database and user-controlled import/export.

## Feature roadmap

1. [x] Initial responsive workspace shell.
2. [ ] Chat composer, streaming responses, message actions, regeneration, editing.
3. [ ] Provider connection and secure credential/session handling.
4. [ ] Conversation persistence, search, archive, pinning, folders, import/export.
5. [ ] Attachments, image understanding, document handling.
6. [ ] Model selection and supported reasoning controls.
7. [ ] Tool runtime, approvals, MCP client, integration catalogue.
8. [ ] Web search, research workflows, data analysis and code execution where supported.
9. [ ] Voice, audio, image generation and other provider capabilities where supported.
10. [ ] Projects, custom instructions, memory controls and personalization.
11. [ ] Android packaging, native file picker, share sheet, notifications and testing.
12. [ ] Accessibility, security review, performance and release pipeline.

## Development

Requires Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Security notes

- Do not commit API keys, OAuth client secrets, refresh tokens, or Supabase service-role keys.
- Use PKCE for public OAuth clients where supported.
- Keep provider tokens in secure platform storage and avoid exposing them to the UI.
- Request only the scopes required by each integration.
- Require confirmation before destructive or externally visible tool actions.
