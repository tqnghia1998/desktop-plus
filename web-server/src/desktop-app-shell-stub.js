const path = require('./desktop-node-path-stub')

function openExternal(url) {
  window.open(url, '_blank', 'noopener,noreferrer')
  return Promise.resolve(true)
}

async function postOpen(filePath, reveal) {
  const headers = new Headers({ 'Content-Type': 'application/json' })
  headers.set(
    'X-Desktop-Plus-Session',
    window.__DESKTOP_PLUS_RUNTIME__?.session || ''
  )
  const response = await fetch('/api/os/open', {
    method: 'POST',
    headers,
    body: JSON.stringify({ path: filePath, reveal }),
  })
  if (response.ok) return ''
  const payload = await response.json().catch(() => ({}))
  return payload.error || 'Failed to open path'
}

function showItemInFolder(filePath) {
  return postOpen(filePath, true).then(
    () => undefined,
    () => undefined
  )
}

function showFolderContents(folderPath) {
  return postOpen(folderPath, false).then(
    () => undefined,
    () => undefined
  )
}

function openPath(filePath) {
  return postOpen(filePath, false).catch(
    error => error?.message || 'Failed to open path'
  )
}

function revealInFileManager(repository, filePath) {
  const fullPath = filePath
    ? path.join(repository.path, filePath)
    : repository.path
  return showItemInFolder(fullPath)
}

module.exports = {
  shell: {
    openExternal,
    openPath,
    showItemInFolder,
    showFolderContents,
  },
  openExternal,
  revealInFileManager,
}
