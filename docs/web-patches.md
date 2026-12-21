# Vibing workspace companion

The maintenance branch supplies the Desktop Plus Git tool in Space App Vibing.
The host selects the worktree and starts a loopback companion on demand. The
repository panel uses the shared Desktop Plus theme, diff renderer, and controls
for Changes, History, Compare, selected-file and hunk commits, stashes, and
contextual Git actions.

| Source | Responsibility |
| --- | --- |
| `app/src/patches/web/application.tsx`, `repository.tsx` | Repository panel, preferences, progress, and recovery dialogs |
| `app/src/patches/web/changes.tsx`, `history.tsx` | Working changes, stash diffs, history, and branch comparisons |
| `app/src/patches/web/store.ts`, `client.ts`, `platform.ts` | Scoped Git operations, tracked authentication prompts, and local integrations |
| `app/src/patches/vibing/` | Theme, embedding, and host refresh |
| `web-server/server.js`, `src/patches/vibing/workspace.js` | Companion lifecycle, worktree and path validation, and Git operations |
| `scripts/bundle-desktop-plus-web.mjs` | Package the renderer and companion dependencies |

Native renderer components provide the look and behavior. Keep the browser
adapter changes at those component boundaries. The companion uses Git’s
configured credential helper and retains SSH and one-time HTTP(S) prompts.
Vibing owns repository setup, worktree lifecycle, and application updates.

The [baseline tag](https://github.com/tqnghia1998/desktop-plus/tree/vibing-baseline-2026-12-21)
retains the original standalone adapter and its integration suites. The
[maintenance policy](../web-server/FORK-OVERLAY.md) describes the active branch.

## Verification and packaging

Run `npm run test:web` for the source boundaries, TypeScript, operation parity,
workspace API, and platform checks. The workspace test covers Compare, history
and commit diffs, selected-file commits with co-authors, stash recovery, and
worktree-scoped file and editor actions.

To create a release bundle from a selected maintenance commit, run:

```sh
NODE_ENV=production BUILD_SHA="$(git rev-parse HEAD)" npm run build:web
node scripts/bundle-desktop-plus-web.mjs <output-directory>
```

Run the workspace API test against the extracted package with
`DESKTOP_PLUS_TEST_SERVER` set to the packaged `web-server/server.js` path.
Update Vibing's renderer, runtime archive, and platform manifest together.
