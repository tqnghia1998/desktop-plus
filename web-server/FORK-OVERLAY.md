# Vibing Desktop Plus maintenance

The `vibing/maintenance` branch supplies Vibing’s worktree Git panel.
The original Desktop Plus Web 4.0.0 build is recorded by the immutable
`vibing-baseline-2026-12-21` tag at
`300d362ad8ca453cc829452eacb3c751081a893f`.

Advance maintenance through reviewed patches for security, Git or macOS
compatibility, and requested Git tool changes. Fetch
[Desktop Plus upstream](https://github.com/desktop-plus/desktop-plus) when
reviewing an individual fix, then cherry-pick or adapt the patch.
The baseline tag retains the earlier standalone web port and overlay checklist.

| Integration | Source |
| --- | --- |
| Bind the companion and API to one worktree | `server.js`, `src/patches/vibing/workspace.js` |
| Permit framing by the Vibing host | `src/patches/vibing/embedding.js` |
| Apply host theme and refresh messages | `app/src/patches/vibing/` |
| Render Changes, History, Compare, and commit and stash workflows | `app/src/patches/web/` |
| Build the pinned companion bundle | `scripts/bundle-desktop-plus-web.mjs` |

The [patch map](../docs/web-patches.md) gives the workspace verification and
packaging commands. Check worktree operations and their dialogs in Vibing before
changing the shipped revision.
