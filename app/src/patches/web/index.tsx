import * as React from 'react'
import * as ReactDOM from 'react-dom'

import { VibingChangesView } from '../vibing/changes-view'
import { WebApp } from './application'
import { webGitClient } from './client'
import { webPlatform } from './platform'
import { createWebApplicationStore } from './store'
;(
  window as Window & { __DESKTOP_PLUS_SOURCE_RENDERER__?: boolean }
).__DESKTOP_PLUS_SOURCE_RENDERER__ = true

const root = document.getElementById('root')
const changesRepository = window.__DESKTOP_PLUS_RUNTIME__?.changesRepository
if (changesRepository) {
  ReactDOM.render(<VibingChangesView path={changesRepository} />, root)
} else {
  const store = createWebApplicationStore(webGitClient, webPlatform)
  ReactDOM.render(<WebApp dispatcher={store.dispatcher} store={store} />, root)
}
