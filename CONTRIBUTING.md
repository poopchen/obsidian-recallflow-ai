# Contributing to RecallFlow AI

## Development setup

1. Fork and clone the repository.
2. Run `npm install`.
3. Run `npm run dev` while developing.
4. Copy the release assets to a test vault under `.obsidian/plugins/recallflow-ai/` and reload Obsidian.

## Pull requests

- Keep each pull request focused on one change.
- Preserve local-first behavior. New network requests must be necessary, visible to users, and documented.
- Do not add telemetry or transmit vault content without explicit user consent.
- Use stable command IDs and avoid changing the released plugin ID.
- Run `npm run build` before opening a pull request. Run `npm run lint` and address any newly introduced issues.
- Update documentation and translations for user-visible behavior changes.

## Reporting issues

Include the Obsidian version, operating system, plugin version, steps to reproduce, expected behavior, and actual behavior. Never include API keys or private note content in an issue.
