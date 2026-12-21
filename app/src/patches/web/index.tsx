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
const store = createWebApplicationStore(
  webGitClient,
  webPlatform,
  workspacePath
)

ReactDOM.render(
  <WebApp
    dispatcher={store.dispatcher}
    store={store}
    workspaceOnly={workspacePath !== undefined}
  />,
  document.getElementById('root')
)
