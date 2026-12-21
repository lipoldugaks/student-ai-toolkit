# StudyKit — Student AI Toolkit

A dependency-free, local-first study workspace for students. Build better study prompts, practice flashcards, find research sources, focus with a timer, and discover free learning tools. Optional AI tutoring uses OpenRouter's free-model router through a server running on your own computer.

**Status:** v0.1 prototype. No claims of users, downloads, external contributors, or Claude eligibility are made.

## Features

| Feature | Works on GitHub Pages | Works locally |
| --- | --- | --- |
| Study prompt builder and clipboard copy | Yes | Yes |
| Flashcards (saved in browser storage when available) | Yes | Yes |
| Research search links (internet needed to open results) | Yes | Yes |
| Focus timer | Yes | Yes |
| Curated learning resources | Yes | Yes |
| AI tutor using your OpenRouter key | No | Optional |

AI outputs may be incorrect. Confirm important information against textbooks and original research. Follow your academic institution's AI policy. Never send passwords, identifying data, confidential coursework, or sensitive notes to a model. StudyKit does not collect analytics or create accounts. Flashcards are stored in this browser, not encrypted, and can be cleared.

## Quick start (Windows / macOS / Linux)

Install Node.js 22 or newer (Node 24 recommended). Git is optional for local running but needed to publish. No npm dependencies or paid subscription are required.

1. Download and extract the ZIP.
2. Open the extracted `student-ai-toolkit` folder in VS Code.
3. Select **Terminal → New Terminal**. Run:

   ```sh
   node --version
   npm test
   npm start
   ```

4. Open <http://127.0.0.1:3000> in your browser.
5. To stop: press Ctrl+C in the terminal.

Do not double-click `docs/index.html`: browsers often block ES modules with file://. Use the local server or GitHub Pages.

### Optional AI tutor

1. Create an OpenRouter account and obtain your own key at <https://openrouter.ai/keys>.
2. Copy `.env.example` to a new file named `.env` (VS Code can create it). Add your key after the equals sign:

   ```dotenv
   OPENROUTER_API_KEY=your_actual_key_here
   ```

3. Stop and restart `npm start`. The connection indicator should say **Local AI connected** (this indicates key configuration, not authentication).
4. Choose a study task, enter a topic, click **Build study prompt**, then **Ask free AI model**. Confirm that you want to send your prompt.

Only the fixed `openrouter/free` route is requested. Availability and quotas depend on OpenRouter; a free model can be unavailable or rate limited. The key remains in the server environment and is not served to the browser. The server binds to IPv4 loopback, checks Host and Origin, limits input and permits one active AI request. It is **not a public production API**; do not expose it through a tunnel. Don't commit your `.env`.

More: [OpenRouter free route](https://openrouter.ai/openrouter/free), [free model catalog](https://openrouter.ai/collections/free-models), [API docs](https://openrouter.ai/docs/).

## Architecture

```text
Browser (HTML, CSS, vanilla JS)
  ├─ core.mjs: prompts, flashcard parser, links, timer formatting
  ├─ app.mjs: UI, timers, browser-local deck storage
  └─ optional same-origin POST /api/chat
         └─ Node HTTP server (localhost only)
                └─ OpenRouter free model router (HTTPS)
```

GitHub Pages serves only the `docs/` static files. The local server serves that same UI and optional API. Nothing requires an external database. API key configuration is server-only. Research and tool links open external services; they do not claim to retrieve full-text papers.

```text
student-ai-toolkit/
  docs/                  static frontend for GitHub Pages
    index.html
    style.css
    app.mjs
    core.mjs
    .nojekyll
  server.mjs             optional local AI endpoint
  test/                  automated unit and API tests
  .github/workflows/     automated CI
  .env.example           configuration template (no secrets)
  .gitignore
  package.json
  README.md
  LICENSE
  CONTRIBUTING.md
  SECURITY.md
  LAUNCH_GUIDE.md
```

## Testing

`npm test` runs Node's built-in test runner. No API key is needed. Tests cover prompt generation/validation, deck parsing, research links, formatting, static routes, key-free status, mocked AI requests, origin checks and upstream limits. The live OpenRouter call is not verified; test it with your own key if desired. Browser smoke testing was attempted, but the test environment browser executable was unavailable. Complete the manual UI checklist before publishing.

Manual acceptance checks:
- Build and copy a prompt; test all four study tasks and empty input.
- Load example flashcards, create deck, flip, navigate, refresh and clear.
- Enter a research topic containing spaces and punctuation; verify links.
- Start/pause/resume/reset a timer; switch between focus and break.
- Filter the tool directory, navigate all pages and test on a phone.
- With no key, confirm the Ask button remains disabled and all offline features work.
- With a key, send a short non-sensitive prompt and verify an actual response; test graceful handling of an invalid key.
- On published GitHub Pages, confirm that AI is disabled by design.

## Deployment

Publish the public repository and enable GitHub Pages with the `main` branch, `/docs` folder. Read [LAUNCH_GUIDE.md](LAUNCH_GUIDE.md) for Windows instructions, a one-day schedule and responsible Claude application guidance.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for meaningful ways to help. Please report real bugs and ideas, and avoid low-value bulk pull requests. See [SECURITY.md](SECURITY.md) for responsible disclosure.

## License

MIT. See [LICENSE](LICENSE). Third-party services and websites retain their own terms and intellectual property.
