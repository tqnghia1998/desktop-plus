import type { DiffSelection } from '../../models/diff'
import type { Emoji } from '../../lib/emoji'

export interface WebRepository {
  readonly path: string
  readonly name: string
  readonly lastOpenedAt?: number
  readonly defaultBranch: string | null
  readonly currentBranch?: string | null
  readonly alias?: string | null
  readonly group?: string | null
  readonly changedFilesCount?: number
  readonly aheadBehind?: {
    readonly ahead: number
    readonly behind: number
  } | null
  readonly remoteURL?: string | null
  readonly remoteWebURL?: string | null
  readonly worktrees?: ReadonlyArray<WebWorktree>
  readonly isTutorialRepository?: boolean
}

export interface WebRepositoryInspection {
  readonly path: string
  readonly repositoryPath: string
  readonly kind: 'regular' | 'bare' | 'missing' | 'unsafe'
  readonly exists: boolean
  readonly isDirectory: boolean
  readonly unsafePath?: string
  readonly repositoryName: string
  readonly parentPath: string
}

export interface WebSubmoduleStatus {
  readonly commitChanged: boolean
  readonly modifiedChanges: boolean
  readonly untrackedChanges: boolean
  readonly recordedCommit?: string | null
  readonly currentCommit?: string | null
  readonly nested?: ReadonlyArray<{
    readonly path: string
    readonly status: WebSubmoduleStatus
  }>
}

export interface WebFile {
  readonly path: string
  readonly oldPath?: string
  readonly status: {
    readonly kind: string
    readonly entry?: {
      readonly us: string
      readonly them: string
    }
    readonly conflictMarkerCount?: number
    readonly submoduleStatus?: WebSubmoduleStatus
  }
}

export interface WebStatus {
  readonly workingDirectory: {
    readonly files: ReadonlyArray<WebFile>
  }
  readonly operation: string | null
  readonly operationState?: {
    readonly currentCommit?: string | null
    readonly position?: number | null
    readonly totalCommitCount?: number | null
  } | null
}

export interface WebBranch {
  readonly name: string
  readonly upstream: string | null
  readonly isGone?: boolean
  readonly type?: 'Local' | 'Remote'
  readonly ref?: string
  readonly tip?: {
    readonly sha: string
    readonly author?: {
      readonly date: string
    }
  }
}

export interface WebBranchPruneCandidate {
  readonly name: string
  readonly ref: string
  readonly sha: string
  readonly upstream: string
}

export type WebPullStrategy = 'merge' | 'rebase' | 'ff-only'
export type WebSubmoduleUpdateStrategy = 'checkout' | 'merge' | 'rebase'

export interface WebBranches {
  readonly branch: WebBranch | null
  readonly defaultBranch: string | null
  /** Timestamp of the most recent successful fetch, derived from FETCH_HEAD. */
  readonly lastFetched: string | null
  readonly recentBranches: ReadonlyArray<string>
  readonly pullWithRebase?: boolean
  readonly branches?: ReadonlyArray<WebBranch>
  readonly mergedBranches?: ReadonlyArray<WebBranch>
  readonly remotes?: ReadonlyArray<WebRemote>
  readonly tags?: ReadonlyArray<WebTag>
  readonly stashes?: ReadonlyArray<WebStash>
  readonly worktrees?: ReadonlyArray<WebWorktree>
  readonly worktreeInclude?: {
    readonly configured: boolean
    readonly patterns: ReadonlyArray<string>
  }
  readonly localCommitSHAs?: ReadonlyArray<string>
  readonly tagsToPush?: ReadonlyArray<string>
  readonly aheadBehind: {
    readonly ahead: number
    readonly behind: number
  } | null
}

export interface WebRemote {
  readonly name: string
  readonly url: string
  readonly webURL?: string | null
}

export interface WebTag {
  readonly name: string
  readonly sha: string
  readonly pushedRemotes?: ReadonlyArray<string>
}

export interface WebStash {
  readonly name: string
  readonly branchName: string
  readonly customName: string | null
  readonly stashSha: string
  readonly createdAt: string
}

export interface WebStashFiles {
  readonly files: ReadonlyArray<WebFile>
}

export interface WebGitIgnoreRequest {
  readonly paths: ReadonlyArray<string>
  readonly kind: 'file' | 'pattern'
}

export interface WebGitIgnore {
  readonly text: string | null
}

export interface WebWorktree {
  readonly path: string
  readonly head: string
  readonly branch: string | null
  readonly isDetached: boolean
  readonly type: 'main' | 'linked'
  readonly isLocked: boolean
  readonly isPrunable: boolean
  readonly isDirty?: boolean
}

export interface WebCommit {
  readonly sha: string
  readonly shortSha: string
  readonly summary: string
  readonly body: string
  readonly author: {
    readonly name: string
    readonly email: string
    readonly date: string
    readonly tzOffset: number
  }
  readonly committer: {
    readonly name: string
    readonly email: string
    readonly date: string
    readonly tzOffset: number
  }
  readonly parentSHAs: ReadonlyArray<string>
  readonly trailers: ReadonlyArray<WebCommitTrailer>
  readonly tags: ReadonlyArray<string>
}

export interface WebHistory {
  readonly commits: ReadonlyArray<WebCommit>
}

export interface WebComparison extends WebHistory {
  readonly ahead: number
  readonly behind: number
}

export interface WebCommitDetails {
  readonly files: ReadonlyArray<
    WebFile & {
      readonly commitish: string
      readonly parentCommitish: string
    }
  >
  readonly linesAdded: number
  readonly linesDeleted: number
}

export interface WebDiff {
  readonly patch: string
  readonly submoduleUrl?: string | null
  readonly fullPath?: string
  readonly image?: {
    readonly previous?: {
      readonly contents: string
      readonly mediaType: string
      readonly bytes: number
    }
    readonly current?: {
      readonly contents: string
      readonly mediaType: string
      readonly bytes: number
    }
  } | null
  readonly fileContents?: {
    readonly oldContents: ReadonlyArray<string>
    readonly newContents: ReadonlyArray<string>
    readonly canBeExpanded: boolean
  } | null
}

export interface WebHistoryRewriteUndo {
  readonly branch: string
  readonly originalTip: string
  readonly rewrittenTip: string
}

export interface WebCherryPickUndo extends WebHistoryRewriteUndo {
  readonly count: number
}

export interface WebChangesFilter {
  readonly filterText: string
  readonly isIncludedInCommit: boolean
  readonly isExcludedFromCommit: boolean
  readonly isNewFile: boolean
  readonly isModifiedFile: boolean
  readonly isDeletedFile: boolean
}

export interface WebGitIdentityOrigin {
  readonly scope: string
  readonly origin: string
}

export interface WebGitIdentity {
  readonly name: string
  readonly email: string
  readonly nameOrigin: WebGitIdentityOrigin | null
  readonly emailOrigin: WebGitIdentityOrigin | null
  readonly localName: string | null
  readonly localEmail: string | null
  readonly globalName: string | null
  readonly globalEmail: string | null
}

export interface WebHookFailure {
  readonly hookName: string
  readonly terminalOutput: string
}

export interface WebOperationOutput {
  readonly stdout: string
  readonly stderr: string
  readonly exitCode: number
}

export interface WebOperationTask {
  readonly id: string
  readonly operation: WebGitOperation
  readonly status: 'running' | 'completed' | 'failed' | 'cancelled'
  readonly phase: string
  readonly output: string
  readonly progress: number | null
  readonly position: number | null
  readonly totalCommitCount: number | null
  readonly currentCommit: string | null
  readonly currentCommitSummary: string | null
  readonly result: WebOperationResult | null
  readonly error: string | null
  readonly errorCode: string | null
  readonly hookFailure?: WebHookFailure | null
  readonly configLockScope?: WebGitConfigScope | null
  readonly bypassURL?: string | null
  readonly authPrompt?: WebSSHAuthPrompt | null
}

export type WebSSHAuthPrompt =
  | {
      readonly type: 'host'
      readonly host: string
      readonly ip: string
      readonly keyType: string
      readonly fingerprint: string
    }
  | { readonly type: 'passphrase'; readonly keyPath: string }
  | { readonly type: 'password'; readonly username: string }

export type WebGitConfigScope = 'local' | 'global'

export type WebRepositoryDeleteMode = 'trash' | 'permanent'

export interface WebCommitTrailer {
  readonly token: string
  readonly value: string
}

export interface WebCommitOptions {
  readonly amend: boolean
  readonly signOff: boolean
  readonly noVerify: boolean
  readonly allowEmpty: boolean
}

export const webOperationNames = [
  'fetch',
  'update-from-default',
  'fetch-refspec',
  'prune-branches',
  'pull',
  'push',
  'publish-branch',
  'checkout',
  'checkout-commit',
  'create-branch',
  'rename-branch',
  'delete-branch',
  'delete-branches',
  'delete-remote-branch',
  'discard',
  'stash',
  'stash-apply',
  'stash-pop',
  'stash-drop',
  'stash-rename',
  'undo',
  'reset-commit',
  'reset-upstream',
  'revert',
  'cherry-pick',
  'continue-cherry-pick',
  'abort-cherry-pick',
  'merge',
  'squash-merge',
  'rebase',
  'continue-rebase',
  'skip-rebase',
  'abort-merge',
  'abort-rebase',
  'abort-squash',
  'remote-add',
  'remote-set-url',
  'remote-remove',
  'tag-create',
  'tag-delete',
  'delete-remote-tag',
  'worktree-add',
  'worktree-move',
  'worktree-remove',
  'worktree-prune',
  'submodule-update',
  'fast-forward',
  'undo-history-rewrite',
  'undo-cherry-pick',
  'reorder-commits',
  'squash-commits',
  'resolve-conflict',
  'finish-merge',
  'discard-patch',
  'lfs-install',
  'commit',
] as const

export type WebGitOperation = typeof webOperationNames[number]

export interface WebOperationOptions {
  readonly values?: ReadonlyArray<string>
  readonly files?: ReadonlyArray<string>
  readonly patches?: ReadonlyArray<string>
  readonly message?: string
  readonly trailers?: ReadonlyArray<WebCommitTrailer>
  readonly confirmed?: boolean
  readonly amend?: boolean
  readonly signOff?: boolean
  readonly noVerify?: boolean
  readonly allowEmpty?: boolean
  readonly pushAfterCommit?: boolean
  readonly includeUntracked?: boolean
  readonly keepIndex?: boolean
  readonly mode?: 'mixed' | 'hard'
  readonly force?: boolean
  readonly pullStrategy?: WebPullStrategy
  readonly submoduleStrategy?: WebSubmoduleUpdateStrategy
  readonly dryRun?: boolean
  readonly defaultBranch?: string
  readonly updateStrategy?: 'merge' | 'rebase'
  readonly checkout?: boolean
  readonly createLocalBranch?: string
  readonly moveChanges?: boolean
  readonly stashChanges?: boolean
  /**
   * Credentials supplied by the in-app authentication dialog for one remote
   * operation. They are never persisted in browser storage.
   */
  readonly genericCredentials?: {
    readonly username: string
    readonly password: string
  }
  readonly resolutions?: ReadonlyArray<
    readonly [string, 'ours' | 'theirs' | 'manual']
  >
  readonly [key: string]: unknown
}

export interface WebOperationResult {
  readonly stdout: string
  readonly stderr: string
  readonly exitCode: number
  readonly repositoryPath?: string
  readonly candidates?: ReadonlyArray<WebBranchPruneCandidate>
  readonly pruned?: ReadonlyArray<WebBranchPruneCandidate>
  readonly undo?: {
    readonly branch: string
    readonly originalTip: string
    readonly rewrittenTip: string
  }
}

export interface WebCustomIntegration {
  readonly path: string
  readonly arguments: string
}

export interface WebIntegrationSelection {
  readonly name: string | null
  readonly custom: WebCustomIntegration | null
}

export interface WebApplicationState {
  readonly repositories: ReadonlyArray<WebRepository>
  readonly emoji: Map<string, Emoji>
  readonly selectedRepositoryInspection: WebRepositoryInspection | null
  readonly selectedRepositoryPath: string | null
  readonly selectedFilePath: string | null
  readonly includedFiles: ReadonlyArray<string>
  readonly fileSelections: ReadonlyMap<string, DiffSelection>
  readonly partialFilePatches: ReadonlyMap<string, string>
  readonly changesFilter: WebChangesFilter
  readonly gitIdentity: WebGitIdentity | null
  readonly commitDraft: string
  readonly commitTrailerText: string
  readonly commitOptions: WebCommitOptions
  readonly commitToAmend: WebCommit | null
  readonly commitDialogRequest: number
  readonly commitSpellcheckEnabled: boolean
  readonly historyFilterText: string
  readonly historyGraphMode: boolean
  readonly historyGraphHiddenRefs: ReadonlyArray<string>
  readonly historyGraphCollapsedGroups: ReadonlyArray<string>
  readonly selectedSection: 'changes' | 'history' | 'compare'
  readonly status: WebStatus | null
  readonly branches: WebBranches | null
  readonly history: ReadonlyArray<WebCommit>
  readonly historyRewriteUndo: WebHistoryRewriteUndo | null
  readonly cherryPickUndo: WebCherryPickUndo | null
  readonly hasMoreHistory: boolean
  readonly selectedHistoryCommitSHA: string | null
  readonly historyCommitDetails: WebCommitDetails | null
  readonly selectedHistoryFilePath: string | null
  readonly historyDiff: WebDiff | null
  readonly historyInspectionLoading: boolean
  readonly comparisonBranch: string | null
  readonly comparisonMode: 'Ahead' | 'Behind'
  readonly comparisonFilterText: string
  readonly comparisonBranchListVisible: boolean
  readonly comparison: WebComparison | null
  readonly comparisonLoading: boolean
  readonly diff: WebDiff | null
  readonly inspectedStash: WebStash | null
  readonly stashFiles: ReadonlyArray<WebFile>
  readonly selectedStashFilePath: string | null
  readonly stashDiff: WebDiff | null
  readonly loading: boolean
  readonly error: string | null
  readonly errorCode: string | null
  readonly errorActionURL: string | null
  readonly hookFailure: WebHookFailure | null
  readonly operationOutput: WebOperationOutput | null
  readonly operationTask: WebOperationTask | null
  readonly configLockScope: WebGitConfigScope | null
  readonly canRetry: boolean
}

export interface WebApplicationStore {
  getState(): WebApplicationState
  subscribe(listener: () => void): () => void
}

export interface WebDispatcher {
  inspectRepository(path: string): Promise<WebRepositoryInspection>
  trustRepository(path: string): Promise<void>
  selectRepository(path: string): Promise<void>
  relocateRepository(oldPath: string, newPath: string): Promise<void>
  refresh(): Promise<void>
  selectFile(path: string): Promise<void>
  setFileIncluded(path: string, included: boolean): void
  setFileSelection(
    path: string,
    selection: DiffSelection,
    patch: string | null
  ): void
  setChangesFilterText(text: string): void
  setComparisonFilterText(text: string): void
  setComparisonBranchListVisible(visible: boolean): void
  setChangesFilterOption(
    option:
      | 'isIncludedInCommit'
      | 'isExcludedFromCommit'
      | 'isNewFile'
      | 'isModifiedFile'
      | 'isDeletedFile',
    enabled: boolean
  ): void
  setAllVisibleFilesIncluded(
    files: ReadonlyArray<string>,
    included: boolean
  ): void
  setHistoryFilterText(text: string): Promise<void>
  setHistoryGraphMode(enabled: boolean): Promise<void>
  setHistoryGraphHiddenRefs(refs: ReadonlyArray<string>): void
  setHistoryGraphCollapsedGroups(groups: ReadonlyArray<string>): void
  inspectHistoryCommit(sha: string): Promise<void>
  selectHistoryFile(path: string): Promise<void>
  clearHistoryInspection(): void
  loadComparison(branch: string, mode: 'Ahead' | 'Behind'): Promise<void>
  loadRemoteTagMetadata(): Promise<WebBranches>
  inspectStash(stash: WebStash): Promise<void>
  selectStashFile(path: string): Promise<void>
  clearStashInspection(): void
  loadGitIdentity(): Promise<void>
  configureGitIdentity(
    scope: WebGitConfigScope,
    name: string,
    email: string
  ): Promise<void>
  recoverGitConfigLock(scope: WebGitConfigScope): Promise<void>
  openGlobalGitConfig(): Promise<void>
  setCommitDraft(message: string): void
  setCommitTrailerText(text: string): void
  setCommitOption(option: keyof WebCommitOptions, value: boolean): void
  startAmendingCommit(sha: string): Promise<void>
  stopAmendingCommit(): void
  requestCommitDialog(): void
  setCommitSpellcheckEnabled(enabled: boolean): void
  appendIgnoreFile(paths: ReadonlyArray<string>): Promise<void>
  appendIgnorePattern(patterns: ReadonlyArray<string>): Promise<void>
  readGitIgnore(): Promise<string | null>
  saveGitIgnore(text: string): Promise<void>
  copyPaths(paths: ReadonlyArray<string>, relative: boolean): Promise<void>
  copyText(text: string): Promise<void>
  openPath(path: string, reveal?: boolean): Promise<void>
  openIntegration(
    kind: 'editor' | 'shell',
    path: string,
    selection?: WebIntegrationSelection
  ): Promise<void>
  runOperation(
    operation: WebGitOperation,
    options?: WebOperationOptions
  ): Promise<void>
  runOperationOrThrow(
    operation: WebGitOperation,
    options?: WebOperationOptions
  ): Promise<void>
  cherryPickToBranches(
    branches: ReadonlyArray<string>,
    commits: ReadonlyArray<string>
  ): Promise<void>
  cancelOperation(): Promise<void>
  respondOperationAuth(
    id: string,
    response: string,
    remember?: boolean
  ): Promise<void>
  previewPruneBranches(): Promise<ReadonlyArray<WebBranchPruneCandidate>>
  commit(
    message: string,
    options?: Omit<WebOperationOptions, 'message'>
  ): Promise<boolean>
  discardFiles(
    files: ReadonlyArray<string>,
    confirmed: boolean,
    permanently?: boolean
  ): Promise<void>
  selectSection(section: WebApplicationState['selectedSection']): Promise<void>
  loadMoreHistory(): Promise<void>
  removeRepository(path: string): void
  deleteRepository(path: string, mode: WebRepositoryDeleteMode): Promise<void>
  dismissError(): void
  openErrorAction(): void
  retryLastAction(): Promise<void>
  retryLastActionWithCredentials(
    username: string,
    password: string
  ): Promise<void>
  dismissHistoryRewriteUndo(): void
  dismissCherryPickUndo(): void
  launchIntegration(
    kind: 'editor' | 'shell',
    name: string | null,
    custom?: WebCustomIntegration | null,
    target?: string
  ): Promise<void>
  openExternal(url: string): void
}

export interface WebGitClient {
  inspectRepository(path: string): Promise<WebRepositoryInspection>
  trustRepository(path: string): Promise<void>
  deleteRepository(path: string, mode: WebRepositoryDeleteMode): Promise<void>
  getStatus(path: string): Promise<WebStatus>
  getBranches(path: string, includeRemoteTags?: boolean): Promise<WebBranches>
  getHistory(
    path: string,
    limit: number,
    skip: number,
    query?: string,
    all?: boolean
  ): Promise<WebHistory>
  getComparison(
    path: string,
    branch: string,
    mode: 'Ahead' | 'Behind'
  ): Promise<WebComparison>
  getCommitDetails(path: string, sha: string): Promise<WebCommitDetails>
  getDiff(
    path: string,
    file: string,
    sha?: string,
    oldPath?: string,
    commitish?: string,
    parentCommitish?: string
  ): Promise<WebDiff>
  getStashFiles(path: string, stash: string): Promise<WebStashFiles>
  getStashDiff(path: string, stash: string, file: string): Promise<WebDiff>
  getGitIdentity(path: string): Promise<WebGitIdentity>
  getGlobalGitConfigPath(): Promise<{ readonly path: string }>
  setGitIdentity(
    path: string,
    scope: WebGitConfigScope,
    name: string,
    email: string
  ): Promise<WebGitIdentity>
  recoverGitConfigLock(
    path: string,
    scope: WebGitConfigScope,
    confirmed: boolean
  ): Promise<void>
  readGitIgnore(path: string): Promise<WebGitIgnore>
  saveGitIgnore(path: string, text: string): Promise<WebStatus>
  appendIgnore(path: string, request: WebGitIgnoreRequest): Promise<WebStatus>
  runOperation(
    path: string,
    operation: WebGitOperation,
    options?: WebOperationOptions
  ): Promise<WebOperationResult>
  startOperation(
    path: string,
    operation: WebGitOperation,
    options?: WebOperationOptions
  ): Promise<WebOperationTask>
  getOperation(id: string): Promise<WebOperationTask>
  cancelOperation(id: string): Promise<WebOperationTask>
  respondOperationAuth(
    id: string,
    response: string,
    remember?: boolean
  ): Promise<WebOperationTask>
}

export interface WebPlatform {
  copy(text: string): Promise<void>
  openPath(path: string, reveal?: boolean): Promise<void>
  openIntegration(
    kind: 'editor' | 'shell',
    path: string,
    selection?: WebIntegrationSelection
  ): Promise<void>
  openExternal(url: string): void
  notify(title: string, body: string, onClick?: () => void): void
  launchIntegration(
    kind: 'editor' | 'shell',
    target: string,
    name: string | null,
    custom?: WebCustomIntegration | null
  ): Promise<void>
}
