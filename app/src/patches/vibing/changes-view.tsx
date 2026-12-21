import * as React from 'react'
import { CommittedFileChange } from '../../models/status'
import { Changes } from '../../ui/changes'
import type { Dispatcher } from '../../ui/dispatcher'
import { FileList } from '../../ui/history/file-list'
import { Button } from '../../ui/lib/button'
import { TextBox } from '../../ui/lib/text-box'
import { RepositoryLayout } from '../../ui/repository-layout'
import { webGitClient } from '../web/client'
import type { WebDiff, WebStatus } from '../web/contracts'
import {
  getDesktopDiff,
  getDesktopFileStatus,
  getDesktopRepository,
  getDesktopSubmoduleDiff,
  getDesktopWorkingDirectoryFile,
} from '../web/models'
import {
  useWebDiffPresentationPreferencesState,
  webSidebarWidth,
  WebDiffPresentationPreferencesContext,
} from '../web/preferences'
import { DesktopAppChrome } from '../web/repository'

export function VibingChangesView({ path }: { readonly path: string }) {
  const preferences = useWebDiffPresentationPreferencesState()
  const [status, setStatus] = React.useState<WebStatus | null>(null)
  const [statusError, setStatusError] = React.useState('')
  const [revision, refresh] = React.useReducer((n: number) => n + 1, 0)
  const [diffState, setDiffState] = React.useState<{
    readonly path: string
    readonly status: WebStatus
    readonly diff: WebDiff | null
    readonly error?: string
  } | null>(null)
  const [query, setQuery] = React.useState('')
  const [selection, setSelection] = React.useState<string>()
  const [width, setWidth] = React.useState(320)
  const [treeView, setTreeView] = React.useState(false)

  React.useEffect(() => {
    let current = true
    void webGitClient.getStatus(path).then(
      nextStatus => {
        if (!current) return
        setStatus(nextStatus)
        setStatusError('')
      },
      error => {
        if (current) setStatusError(String(error.message || error))
      }
    )
    return () => {
      current = false
    }
  }, [path, revision])

  const sourceFiles = status?.workingDirectory.files
  const files = React.useMemo(() => {
    const filter = query.trim().toLowerCase()
    return (sourceFiles || [])
      .filter(
        file =>
          file.path.toLowerCase().includes(filter) ||
          file.oldPath?.toLowerCase().includes(filter)
      )
      .map(
        file =>
          new CommittedFileChange(file.path, getDesktopFileStatus(file), '', '')
      )
  }, [query, sourceFiles])
  const selected = files.find(file => file.path === selection) || files[0]
  const selectedPath = selected?.path

  React.useEffect(() => {
    if (!selectedPath || !status) return
    let current = true
    void webGitClient.getDiff(path, selectedPath).then(
      diff => {
        if (current) setDiffState({ path: selectedPath, status, diff })
      },
      error => {
        if (current)
          setDiffState({
            path: selectedPath,
            status,
            diff: null,
            error: String(error.message || error),
          })
      }
    )
    return () => {
      current = false
    }
  }, [path, selectedPath, status])

  const sourceFile = sourceFiles?.find(file => file.path === selectedPath)
  const file = sourceFile && getDesktopWorkingDirectoryFile(sourceFile)
  const matchingDiff =
    diffState?.path === selectedPath && diffState?.status === status
      ? diffState
      : null
  const rawDiff = matchingDiff?.diff || null
  const diff = sourceFile?.status.submoduleStatus
    ? getDesktopSubmoduleDiff(sourceFile, rawDiff)
    : getDesktopDiff(rawDiff)

  return (
    <WebDiffPresentationPreferencesContext.Provider value={preferences}>
      <DesktopAppChrome
        diffFontFamily={preferences.diffFontFamily}
        diffFontSize={preferences.diffFontSize}
        tabSize={preferences.tabSize}
        theme={preferences.theme}
      >
        <RepositoryLayout
          sidebarWidth={{ value: width, min: webSidebarWidth.min, max: 560 }}
          onSidebarResize={setWidth}
          onSidebarReset={() => setWidth(320)}
          sidebar={
            <div className="vibing-changes-sidebar">
              <div className="vibing-changes-filter">
                <TextBox
                  label="Filter files"
                  value={query}
                  onValueChanged={setQuery}
                  type="search"
                  displayClearButton
                />
                <Button size="small" onClick={() => setTreeView(!treeView)}>
                  {treeView ? 'List view' : 'Tree view'}
                </Button>
                <Button size="small" onClick={() => refresh()}>
                  Refresh
                </Button>
              </div>
              <div className="vibing-changes-count" role="status">
                {statusError ||
                  (status
                    ? `${
                        files.length === sourceFiles?.length
                          ? files.length
                          : `${files.length} of ${sourceFiles?.length}`
                      } changed files`
                    : 'Reading changes…')}
              </div>
              <FileList
                files={files}
                availableWidth={width}
                selectedFiles={selected ? [selected] : []}
                onSelectionChanged={items => setSelection(items[0]?.path)}
                onRowDoubleClick={() => undefined}
                selectionMode="single"
                treeView={treeView}
              />
            </div>
          }
          content={
            file && rawDiff ? (
              <Changes
                key={file.id}
                repository={getDesktopRepository(path)}
                file={file}
                diff={diff}
                externalFileContents={
                  rawDiff.fileContents
                    ? { file, ...rawDiff.fileContents }
                    : null
                }
                dispatcher={
                  {
                    onShowDiffMinimapChanged:
                      preferences.onShowDiffMinimapChanged,
                    onShowSideBySideDiffChanged:
                      preferences.onShowSideBySideDiffChanged,
                    onWrapDiffLinesChanged: preferences.onWrapDiffLinesChanged,
                    onHideWhitespaceInChangesDiffChanged: (value: boolean) => {
                      preferences.onHideWhitespaceInDiffChanged(value)
                      return Promise.resolve()
                    },
                  } as unknown as Dispatcher
                }
                readOnly
                isCommitting={false}
                hideWhitespaceInDiff={preferences.hideWhitespaceInDiff}
                imageDiffType={preferences.imageDiffType}
                onChangeImageDiffType={preferences.onImageDiffTypeChanged}
                onDiffOptionsOpened={() => undefined}
                onOpenSubmodule={() => undefined}
                askForConfirmationOnDiscardChanges={true}
                showDiffCheckMarks={false}
                showDiffMinimap={preferences.showDiffMinimap}
                showSideBySideDiff={preferences.showSideBySideDiff}
                wrapDiffLines={preferences.wrapDiffLines}
              />
            ) : (
              <div
                className="vibing-changes-empty"
                role={matchingDiff?.error ? 'alert' : 'status'}
              >
                {matchingDiff?.error ||
                  (file
                    ? 'Reading diff…'
                    : status?.workingDirectory.files.length
                    ? 'No files match the filter.'
                    : status
                    ? 'No local changes.'
                    : statusError
                    ? 'Changes unavailable.'
                    : '')}
              </div>
            )
          }
        />
      </DesktopAppChrome>
    </WebDiffPresentationPreferencesContext.Provider>
  )
}
