import * as React from 'react'
import { RepositorySectionTab } from '../../lib/app-state'
import { getNumber, setNumber } from '../../lib/local-storage'
import { RepositoryLayout } from '../../ui/repository-layout'
import { RepositoryTabs } from '../../ui/repository-tabs'
import { useApplicationState } from '../web/application'
import { DesktopChangesView } from '../web/changes'
import { webGitClient } from '../web/client'
import { DesktopHistoryView } from '../web/history'
import { webPlatform } from '../web/platform'
import {
  useWebDiffPresentationPreferencesState,
  webSidebarWidth,
  webSidebarWidthStorageKey,
  WebDiffPresentationPreferencesContext,
} from '../web/preferences'
import { DesktopAppChrome } from '../web/repository'
import { createWebApplicationStore } from '../web/store'
import { useHostRefresh } from './embedding'

export function VibingChangesView({ path }: { readonly path: string }) {
  const [store] = React.useState(() =>
    createWebApplicationStore(webGitClient, webPlatform, path)
  )
  const { dispatcher } = store
  const state = useApplicationState(store)
  const preferences = useWebDiffPresentationPreferencesState()
  const [sidebarWidth, setSidebarWidth] = React.useState(() =>
    getNumber(webSidebarWidthStorageKey, webSidebarWidth.default)
  )
  const showHistory = state.selectedSection === 'history'
  const selectedSHA = state.selectedHistoryCommitSHA
  const selectedHistoryFile = state.selectedHistoryFilePath
  const firstCommit = state.history[0]?.sha
  const firstCommitFile = state.historyCommitDetails?.files[0]?.path
  const firstChangedFile = state.status?.workingDirectory.files[0]?.path

  useHostRefresh(store, dispatcher)
  React.useEffect(() => {
    void dispatcher.refresh()
  }, [dispatcher])

  React.useEffect(() => {
    if (!showHistory && !state.selectedFilePath && firstChangedFile) {
      void dispatcher.selectFile(firstChangedFile)
    }
  }, [dispatcher, firstChangedFile, showHistory, state.selectedFilePath])

  React.useEffect(() => {
    if (showHistory && !selectedSHA && firstCommit) {
      void dispatcher.inspectHistoryCommit(firstCommit)
    }
  }, [dispatcher, firstCommit, selectedSHA, showHistory])

  React.useEffect(() => {
    if (showHistory && selectedSHA && !selectedHistoryFile && firstCommitFile) {
      void dispatcher.selectHistoryFile(firstCommitFile)
    }
  }, [
    dispatcher,
    firstCommitFile,
    selectedHistoryFile,
    selectedSHA,
    showHistory,
  ])

  const changeSidebarWidth = (value: number) => {
    setNumber(webSidebarWidthStorageKey, value)
    setSidebarWidth(value)
  }

  const renderView = (mode: 'content' | 'sidebar') =>
    showHistory ? (
      <DesktopHistoryView
        readOnly
        state={state}
        dispatcher={dispatcher}
        mode={mode}
        selectedSHAs={selectedSHA ? [selectedSHA] : []}
        onSelectedSHAsChanged={() => undefined}
        confirmCheckoutCommit={true}
        onConfirmCheckoutCommitChanged={() => undefined}
        preferAbsoluteDates={false}
        showConventionalCommitBadges={true}
        onCommitMessagePopup={() => undefined}
        onHistoryRewriteStarted={() => undefined}
      />
    ) : (
      <DesktopChangesView
        readOnly
        state={state}
        dispatcher={dispatcher}
        mode={mode}
        availableWidth={sidebarWidth - 1}
        onStashActionChanged={() => undefined}
        showCommitLengthWarning={false}
        commitSummaryLengthWarningThreshold={50}
        showChangesFilter={true}
        showStashedChanges={false}
        showCommitAuthorInfo={false}
      />
    )

  return (
    <WebDiffPresentationPreferencesContext.Provider value={preferences}>
      <DesktopAppChrome
        diffFontFamily={preferences.diffFontFamily}
        diffFontSize={preferences.diffFontSize}
        tabSize={preferences.tabSize}
        theme={preferences.theme}
      >
        <RepositoryLayout
          sidebarWidth={{
            value: sidebarWidth,
            min: webSidebarWidth.min,
            max: webSidebarWidth.max,
          }}
          onSidebarResize={changeSidebarWidth}
          onSidebarReset={() => changeSidebarWidth(webSidebarWidth.default)}
          sidebar={
            <>
              <RepositoryTabs
                selectedSection={
                  showHistory
                    ? RepositorySectionTab.History
                    : RepositorySectionTab.Changes
                }
                changesCount={state.status?.workingDirectory.files.length || 0}
                showCompareTab={false}
                onTabClicked={section =>
                  void dispatcher.selectSection(
                    section === RepositorySectionTab.History
                      ? 'history'
                      : 'changes'
                  )
                }
              />
              {state.error ? (
                <div className="panel blankslate" role="alert">
                  {state.error}
                </div>
              ) : null}
              {renderView('sidebar')}
            </>
          }
          content={renderView('content')}
        />
      </DesktopAppChrome>
    </WebDiffPresentationPreferencesContext.Provider>
  )
}
