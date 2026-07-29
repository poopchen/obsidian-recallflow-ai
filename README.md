# RecallFlow AI

Generate flashcards from your Obsidian notes with an OpenAI-compatible LLM, then review them with local spaced repetition.

## ✨ Features

- Generate Q&A, cloze, and multiple-choice flashcards from selected text or an entire note.
- Review due cards in a focused modal with Again, Hard, Good, and Easy ratings.
- Respect daily limits for new cards and due review cards across all study sessions.
- Manage saved cards: search, edit validated card content, or delete cards with confirmation.
- Show a local activity heatmap for successful reviews.
- Choose the language used for generated cards.

## 📖 Overview

RecallFlow AI turns note content into reviewable flashcards without requiring a separate flashcard application. Cards and study statistics stay in the vault's local plugin data. The plugin sends note text only to the LLM endpoint that you configure when you choose to generate cards.

It is intended for learners who keep source material in Obsidian and want a lightweight, local-first review workflow. An OpenAI-compatible API key is required only for card generation; reviewing existing cards works offline.

## 🚀 Installation

### Obsidian Community Plugins

After RecallFlow AI has been accepted into the Community directory, open **Settings → Community plugins → Browse**, search for **RecallFlow AI**, then select **Install** and **Enable**.

### BRAT

BRAT installation requires the public GitHub repository URL. In BRAT, select **Add Beta plugin**, paste the repository URL, then enable **RecallFlow AI** in **Settings → Community plugins**.

### Manual installation

1. Download the release assets `main.js`, `manifest.json`, and `styles.css`.
2. Create `<vault>/.obsidian/plugins/recallflow-ai/`.
3. Copy the three files into that folder.
4. Reload Obsidian, then enable **RecallFlow AI** under **Settings → Community plugins**.

## ⚙️ Usage

1. Open **Settings → RecallFlow AI** and enter the base URL, API key, and model for an OpenAI-compatible LLM service.
2. Set the generated-card language and your daily study limits.
3. In a Markdown note, select text and run **Generate AI flashcards from selection**, or run **Generate AI flashcards from entire note**.
4. Run **Start review session** or select the ribbon icon to study due cards.
5. Reveal or submit your answer, then rate the card. Ratings update the next scheduled review.

For card maintenance, use **Settings → RecallFlow AI → Flashcard management → Open Manager**. Choice cards must have four distinct non-empty options, and the answer must match one option before they can be saved.

## 🎯 Commands

| Command | Description |
|---|---|
| Start review session | Opens a review session for due cards within today’s remaining limits. |
| Generate AI flashcards from selection | Generates cards from the current editor selection. |
| Generate AI flashcards from entire note | Generates cards from the active Markdown note. |

The editor context menu also offers **RecallFlow: Generate AI flashcard** when text is selected.

## 🔧 Settings

| Setting | Description |
|---|---|
| Base URL | Base URL for an OpenAI-compatible chat-completions endpoint. |
| API key | Credential for that endpoint. Obsidian stores it in local plugin data for the vault. |
| Model | Model identifier sent to the configured endpoint. |
| Card language | Language requested for newly generated cards. |
| Maximum new cards per day | Maximum new cards introduced across all study sessions today. |
| Maximum review cards per day | Maximum due review cards shown across all study sessions today. |
| Rerun today’s cards | Resets cards reviewed today so that they become due again. |
| Edit cards | Opens search, edit, and deletion tools for saved cards. |

## 🔒 Privacy

RecallFlow AI has no telemetry and makes no network requests until you explicitly generate cards. Generation sends the selected text or the active note’s content, plus the configured model name, to the LLM endpoint you configure. Review cards and statistics are stored locally by Obsidian in the vault’s plugin data.

## 🏗️ Architecture

```text
src/main.ts
├── services/llmService.ts   Generate and validate LLM flashcards
├── services/fsrsService.ts  Schedule cards and build limited study queues
├── services/i18n.ts         Settings translations
├── ui/reviewModal.ts        Review interaction and ratings
├── ui/cardManageModal.ts    Search, edit validation, and deletion confirmation
└── ui/settingsTab.ts        Settings, limits, and activity heatmap
```

Generation converts an LLM response into local `Card` records. Each rating updates the scheduling fields and daily counters. The plugin serializes settings, cards, and statistics together to prevent concurrent saves from overwriting one another.

## 🛠️ Development

Requirements: Node.js 18 or later and npm.

```bash
npm install
npm run dev
```

`npm run dev` watches `src/main.ts` and writes `main.js`. For a release build:

```bash
npm run build
npm run lint
```

Copy `main.js`, `manifest.json`, and `styles.css` into `<vault>/.obsidian/plugins/recallflow-ai/` to test the plugin locally.

## 📦 Dependencies

- [Obsidian API](https://docs.obsidian.md) — plugin APIs, UI components, and HTTP requests.
- [TypeScript](https://www.typescriptlang.org/) — strict type checking.
- [esbuild](https://esbuild.github.io/) — bundles the plugin into `main.js`.
- [ESLint](https://eslint.org/) and `eslint-plugin-obsidianmd` — code-quality and Obsidian-specific checks.

## 📝 Roadmap

No TODO or FIXME items are currently tracked in the source. Feature requests and bug reports are welcome through the project’s issue tracker once a public repository is configured.

## 🤝 Contributing

Contributions are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md), discuss significant changes in an issue first, and submit focused pull requests with a successful build.

## 📄 License

Licensed under the [0BSD License](LICENSE).

## 📚 Releasing

See [RELEASING.md](RELEASING.md) for the release and Community directory submission checklist.
