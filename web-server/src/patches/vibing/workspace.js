const fs = require('node:fs')
const path = require('node:path')
const { requireAbsolutePath } = require('../../validation')

const workspaceBody = Symbol('vibing workspace body')

const gitReads = new Set([
  '/api/status',
  '/api/branches/current',
  '/api/history',
  '/api/commit',
  '/api/diff',
  '/api/compare',
  '/api/ahead-behind',
  '/api/stash/files',
  '/api/stash/diff',
  '/api/git/identity',
  '/api/gitignore',
  '/api/git/global-config-path',
  '/api/integrations',
  '/api/repository/indicators',
])

const gitActions = new Set([
  '/api/git/operations',
  '/api/git/operation',
  '/api/git/query',
  '/api/git/identity',
  '/api/git/config-lock',
  '/api/gitignore',
  '/api/repository/inspect',
  '/api/repository/trust',
])

const fileActions = new Set([
  '/api/fs/stat',
  '/api/fs/read-file',
  '/api/files/stat',
  '/api/os/open',
  '/api/os/trash',
  '/api/integrations/launch',
])

function inside(root, candidate) {
  return candidate === root || candidate.startsWith(root + path.sep)
}

function scopeError(message, statusCode = 403) {
  return Object.assign(new Error(message), { statusCode })
}

async function workspacePath(root, raw, allowMissing = false) {
  const candidate = path.resolve(requireAbsolutePath(raw, 'workspace path'))
  let ancestor = candidate
  for (;;) {
    try {
      const canonical = await fs.promises.realpath(ancestor)
      const target = path.join(canonical, path.relative(ancestor, candidate))
      if (!inside(root, canonical) || !inside(root, target))
        throw scopeError('Path is outside this workspace')
      return target
    } catch (error) {
      if (
        !allowMissing ||
        error.code !== 'ENOENT' ||
        ancestor === path.dirname(ancestor)
      )
        throw error
      ancestor = path.dirname(ancestor)
    }
  }
}

async function workspaceRepository(root, requested) {
  const repo = await workspacePath(root, requested ?? root)
  if (repo !== root && !fs.existsSync(path.join(repo, '.git')))
    throw scopeError('Path is not a Git checkout in this workspace')
  return repo
}

async function scopeWorkspaceRequest(root, req, url, parseJsonBody) {
  const method = req.method
  const route = url.pathname
  const task = /^\/api\/git\/operations\/[^/]+$/.test(route)
  const file = method === 'POST' && fileActions.has(route)
  const action = method === 'POST' && gitActions.has(route)
  if (
    !(method === 'GET' && gitReads.has(route)) &&
    !(task && (method === 'GET' || method === 'POST')) &&
    !file &&
    !action
  )
    throw scopeError('Unavailable in the Git workspace tool', 404)

  if (method === 'POST') {
    const body = await parseJsonBody(req)
    if (!body || typeof body !== 'object' || Array.isArray(body))
      throw scopeError('A JSON object is required', 400)
    req[workspaceBody] = body
    if (file) {
      const key = route === '/api/integrations/launch' ? 'target' : 'path'
      body[key] = await workspacePath(root, body[key], /\/stat$/.test(route))
      if (route === '/api/os/trash' && body[key] === root)
        throw scopeError('The active worktree cannot be moved to Trash here')
      return
    }
    if (task) return
    if (route === '/api/git/operation' || route === '/api/git/operations') {
      if (/^worktree-/.test(body.operation || ''))
        throw scopeError('Worktree management is available in Vibing')
      if (body.operation === 'init' || body.operation === 'clone')
        throw scopeError('Repository setup is available in Vibing', 404)
    }
    if (route === '/api/git/query') {
      const command =
        body.args?.[body.args?.[0] === '--no-optional-locks' ? 1 : 0]
      if (
        ['init', 'stash', 'worktree'].includes(command) ||
        body.args?.[0] === '-c'
      )
        throw scopeError('This Git action requires a workspace operation')
      if (
        command === 'config' &&
        !body.args.some(arg =>
          [
            '-l',
            '--list',
            '--get',
            '--get-all',
            '--get-regexp',
            '--get-urlmatch',
          ].includes(arg)
        )
      )
        throw scopeError('Git config queries must be read-only')
    }
    body.path = await workspaceRepository(
      root,
      body.path ?? body.repoPath ?? body.workingDirectory
    )
    return body.path
  }
  if (
    task ||
    route === '/api/integrations' ||
    route === '/api/git/global-config-path'
  )
    return
  const repo = await workspaceRepository(root, url.searchParams.get('path'))
  url.searchParams.set('path', repo)
  return repo
}

module.exports = { workspaceBody, scopeWorkspaceRequest }
