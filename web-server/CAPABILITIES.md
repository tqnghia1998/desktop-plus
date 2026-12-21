# Vibing workspace companion capabilities

See the [maintenance patch map](../docs/web-patches.md) for runtime ownership and verification.

| Capability ID | Status | Scope and limitations |
| --- | --- | --- |
| localRepositories | Supported | Use the active Vibing worktree as the repository. |
| history | Supported | Browse commits and file diffs, compare branches, and use the selected-commit context actions. |
| changesAndCommits | Supported | Review working diffs, select files or hunks, edit commits, and monitor Git operations. |
| branchesAndTags | Supported | Use the branch and tag actions available from commit history and Compare. |
| repositoryListIndicators | Deferred | Vibing manages workspace selection and status indicators. |
| repositoryRecovery | Supported | The panel can retry a worktree inspection and expose its recovery state. |
| updateFromDefaultBranch | Supported | The sync menu fetches the latest remotes and updates the current non-default branch from the fetched default-branch ref using merge or rebase. |
| stashes | Supported | Inspect stash files and diffs, apply, restore, rename, or drop stashes. |
| worktrees | Deferred | Vibing owns worktree creation, switching, and removal. |
| advancedHistoryRewrites | Supported | Reorder, squash, and undo history changes using the shared History controls. |
| inProgressGitOperations | Supported | Monitor or cancel tracked operations and handle merge, rebase, and cherry-pick conflicts. |
| pullRequests | Deferred | Hosted Pull Request and merge-request controls are not exposed by the source renderer in the local-only release. |
| hostingAuthentication | Deferred | Git credential helpers and per-operation HTTP(S) and SSH prompts handle repository credentials. |
| editorIntegration | Partial | Repository Tools discovers editors and exposes launch actions through the typed macOS companion contract. The browser fixture validates selection and payloads, but native editor process execution still needs macOS execution evidence. |
| shellIntegration | Partial | Repository Tools discovers shells and exposes launch actions through the typed macOS companion contract. The browser fixture validates selection and payloads, but native shell process execution still needs macOS execution evidence. |
| filesystemIntegration | Partial | Open or reveal workspace files and move eligible changed files to Trash. |
| browserNotifications | Supported | Preferences expose a persisted browser-notification toggle and permission guidance; hosted notification feeds and native notifications remain deferred. |
| nativeNotifications | Deferred | Native desktop notification infrastructure is not part of the web release. |
| automaticUpdates | Deferred | Vibing packages and updates the companion. |
| copilot | Deferred | Copilot controls are not exposed by the source renderer. |
| pushProtectionBypass | Deferred | Hosted push-protection controls are not exposed by the source renderer. |
| repositoryRules | Deferred | Hosted repository-rule controls are not exposed by the source renderer. |
| globalLfsInstall | Deferred | Use the workspace Git installation to manage Git LFS. |
| gitLfs | Deferred | The workspace runtime uses regular Git operations. |

## Hosting providers

| Capability ID | Status | Authentication |
| --- | --- | --- |
| githubDotCom | Deferred | Hosted controls are not exposed by the source renderer in the local-only release. |
| githubEnterprise | Deferred | Hosted controls are not exposed by the source renderer in the local-only release. |
| bitbucket | Deferred | Not exposed by the source renderer |
| gitlab | Deferred | Hosted controls are not exposed by the source renderer in the local-only release. |
| forgejo | Deferred | Includes Codeberg; not exposed by the source renderer |
| gitea | Deferred | Not exposed by the source renderer |
