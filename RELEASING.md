# Releasing RecallFlow AI

## Before creating a release

1. Run `npm run build` and `npm run lint`.
2. Test `main.js`, `manifest.json`, and `styles.css` in a clean test vault.
3. Update `version` in `manifest.json` and `package.json` using Semantic Versioning.
4. Update `versions.json` to map that plugin version to its minimum supported Obsidian version.
5. Confirm the plugin ID remains `recallflow-ai` and that all user-visible documentation is current.

## GitHub release

1. Commit and push the versioned source and root `manifest.json`.
2. Create a GitHub release with a tag exactly equal to the version in `manifest.json` (for example, `1.0.0`, without a `v` prefix).
3. Attach these files individually as release assets: `main.js`, `manifest.json`, and `styles.css`.

## Initial Community directory submission

1. Ensure the public GitHub repository contains an accurate `README.md`, `LICENSE`, and `manifest.json` at its root.
2. Sign in at the Obsidian Community directory, connect the GitHub account that owns the repository, then submit the repository under **Plugins → New plugin**.
3. Confirm that the manifest has the correct unique ID, version, name, description, and minimum app version.
4. Address automated review feedback by updating the repository and publishing a newer tagged GitHub release.

Obsidian installs release assets from the GitHub release whose tag matches `manifest.json`. Refer to the official [submission guide](https://docs.obsidian.md/Plugins/Releasing/Submit%20your%20plugin) and [developer policies](https://docs.obsidian.md/Developer%20policies) before submitting.
