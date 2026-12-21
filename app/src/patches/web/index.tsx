import * as React from 'react'
import * as ReactDOM from 'react-dom'

import { WebApp } from './application'
import { webGitClient } from './client'
import { webPlatform } from './platform'
import { createWebApplicationStore } from './store'
;(
  window as Window & { __DESKTOP_PLUS_SOURCE_RENDERER__?: boolean }
).__DESKTOP_PLUS_SOURCE_RENDERER__ = true

const workspacePath = window.__DESKTOP_PLUS_RUNTIME__?.changesRepository
if (!workspacePath) throw new Error('Desktop Plus requires a Vibing worktree')
const store = createWebApplicationStore(
  webGitClient,
  webPlatform,
  workspacePath
)

ReactDOM.render(
  <WebApp dispatcher={store.dispatcher} store={store} />,
  document.getElementById('root')
)
