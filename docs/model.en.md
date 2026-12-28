# Connect a chat interface to a model

[Home](../README.en.md) · [简体中文](model.md)

## Run a local conversation

After [building](getting-started.en.md), run these commands from the repository root with all three `LIMI_CHAT_*` variables unset. For the standalone archive, unpack `limiui-chat-starter-1.0.0.zip` and run the last two commands alongside `server.mjs`.

```sh
cd build/ui/kits/chat
node --test service.test.mjs
node server.mjs
```

Open [Chat](http://127.0.0.1:3200/), send a fictional prompt and stop the reply midstream. Text already received should remain. Tests use a loopback provider to cover split UTF-8 characters, completion, disconnects and truncation. To run the research project at `build/ui/kits/research` on the same port, stop Chat first.

## Use your own provider

Configure a streaming Chat Completions endpoint on the standalone server only. The following values illustrate the format. Replace the placeholder URL and inject credentials through your server environment. Keep them out of the repository and browser.

```dotenv
LIMI_CHAT_URL=https://api.example.com/v1/chat/completions
LIMI_CHAT_MODEL=your-model-id
LIMI_CHAT_KEY=<server-only-secret>
```

Supply all three variables together. Restart `node server.mjs` and inspect the same-origin [configuration endpoint](http://127.0.0.1:3200/api/config). `connected: true` confirms configuration only. Send a permitted test prompt and verify content and a terminal event. Provider fees may apply. The documentation preview at the repository root always uses sample data.

## Follow the request

| Stage | Implementation and responsibility |
| --- | --- |
| Input | [AIComposer](../ui/blocks/composer.tsx) passes text to `onSubmit(text)`. Your application owns transport, attachment identifiers and retry |
| Request | [stream.ts](../ui/apps/stream.ts) posts same-origin JSON to `/api/chat`. Chat uses `mode: "chat"`, `question`, `docs: []` and optional `previous` |
| Server | [server.mjs](../ui/apps/server.mjs) converts the upstream stream to newline-delimited JSON. Append `value` on `text`, finish on `done`, preserve partial text and offer retry on `error` |
| Stop | The [chat page](../ui/apps/chat.tsx) manages cancellation. Wire `loading` and `onCancel` to the same request, call `AbortController.abort()` and ignore stale chunks |
| Research | After confirmation the [interview page](../ui/apps/interviews.tsx) sends the question, document IDs and titles to `/api/approve`. Send the single-use ticket and excerpts to `/api/chat` |

## Before processing real data

The local server checks browser origin and request scope. Tickets bind a question to document IDs and titles and expire after 90 seconds by default. The demo accepts client-provided excerpts. Verify access against the current identity and fetch trusted document contents on your server. Enforce model, permission and tool choices there.

The demo uses local browser storage. Determine which data may leave the device, then implement authentication, usage and rate limits, and a storage policy. Display public progress only and treat generated code as text.
