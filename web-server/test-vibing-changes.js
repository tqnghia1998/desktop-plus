const assert = require('node:assert/strict')
const { execFileSync } = require('node:child_process')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { once } = require('node:events')
const { test } = require('node:test')
const packagedServer = process.env.DESKTOP_PLUS_TEST_SERVER
const { createServer } = require(packagedServer || './server')

test('the companion requires a Vibing worktree', () => {
  assert.throws(() => createServer(), /requires a bound worktree/)
})

test('Vibing serves native Changes, Compare and History operations for the bound worktree', async t => {
  const worktree = fs.mkdtempSync(path.join(os.tmpdir(), 'vibing-git-test-'))
  t.after(() => fs.rmSync(worktree, { recursive: true, force: true }))
  const git = (...args) => execFileSync('git', args, { cwd: worktree })
  git('init', '-q', '-b', 'main')
  git('config', 'user.name', 'Test')
  git('config', 'user.email', 'test@example.test')
  fs.writeFileSync(path.join(worktree, 'old.txt'), 'hello\n')
  git('add', 'old.txt')
  git('commit', '-qm', 'seed')
  const firstCommit = git('rev-parse', 'HEAD').toString().trim()
  git('checkout', '-qb', 'topic')
  fs.writeFileSync(path.join(worktree, 'topic.txt'), 'from topic\n')
  git('add', 'topic.txt')
  git('commit', '-qm', 'topic')
  const topicCommit = git('rev-parse', 'HEAD').toString().trim()
  git('checkout', '-q', 'main')
  git('merge', '--no-ff', '-qm', 'merge topic', 'topic')
  const mergeCommit = git('rev-parse', 'HEAD').toString().trim()
  git('mv', 'old.txt', 'renamed.txt')
  fs.appendFileSync(path.join(worktree, 'renamed.txt'), 'new line\n')
  fs.writeFileSync(path.join(worktree, 'draft.txt'), 'new file\n')

  const opened = []
  const launched = []
  const server = createServer({
    changesRepository: worktree,
    changesEntry: 'test-view',
    sessionToken: 'test-session',
    openPath: async (...args) => opened.push(args),
    launchIntegration: async target => launched.push(target),
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(
    () =>
      new Promise(resolve => {
        server.close(resolve)
        server.closeAllConnections()
      })
  )
  const base = `http://127.0.0.1:${server.address().port}`
  const headers = { 'x-desktop-plus-session': 'test-session' }
  const request = async (url, init = {}) => {
    try {
      return await fetch(url, { ...init, signal: AbortSignal.timeout(5000) })
    } catch (error) {
      throw new Error(
        `No response from ${init.method ?? 'GET'} ${new URL(url).pathname}`,
        { cause: error }
      )
    }
  }
  const get = (pathname, params = {}) =>
    request(base + pathname + '?' + new URLSearchParams(params), { headers })
  const post = (pathname, body) =>
    request(base + pathname, {
      method: 'POST',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })

  assert.equal((await fetch(base + '/api/status')).status, 403)
  assert.equal((await get('/api/status', { path: os.tmpdir() })).status, 403)
  assert.equal(
    (
      await post('/api/git/operations', {
        path: os.tmpdir(),
        operation: 'commit',
      })
    ).status,
    403
  )
  for (const endpoint of [
    '/api/repository/delete',
    '/api/updates',
    '/api/gitlab/auth',
    '/api/copilot',
  ]) {
    assert.equal((await post(endpoint, { path: worktree })).status, 404)
  }
  assert.equal(
    (await post('/api/git/operations', { operation: 'clone' })).status,
    404
  )
  const status = await (await get('/api/status', { path: worktree })).json()
  assert.deepEqual(
    status.workingDirectory.files.map(file => file.path).sort(),
    ['draft.txt', 'renamed.txt']
  )

  for (const [file, line] of [
    ['draft.txt', '+new file'],
    ['renamed.txt', '+new line'],
  ]) {
    const diff = await get('/api/diff', { file })
    assert.equal(diff.status, 200)
    assert.ok((await diff.json()).patch.includes(line))
  }

  const branches = await (await get('/api/branches/current')).json()
  assert.equal(branches.branch.name, 'main')
  const history = await (await get('/api/history')).json()
  assert.equal(history.commits[0].sha, mergeCommit)
  const comparison = await (
    await get('/api/compare', { branch: 'topic', mode: 'Ahead' })
  ).json()
  assert.equal(comparison.ahead, 1)
  assert.equal(comparison.commits[0].sha, mergeCommit)

  for (const [sha, file, line] of [
    [firstCommit, 'old.txt', '+hello'],
    [topicCommit, 'topic.txt', '+from topic'],
    [mergeCommit, 'topic.txt', '+from topic'],
  ]) {
    const details = await get('/api/commit', { sha })
    assert.equal(details.status, 200)
    assert.deepEqual(
      (await details.json()).files.map(entry => entry.path),
      [file]
    )
    const diff = await get('/api/diff', { file, sha, parentCommitish: sha })
    assert.equal(diff.status, 200)
    assert.ok((await diff.json()).patch.includes(line))
  }
  assert.equal(
    (await get('/api/diff', { sha: firstCommit, file: 'draft.txt' })).status,
    404
  )

  assert.equal(
    (await post('/api/os/open', { path: worktree, reveal: true })).status,
    200
  )
  assert.equal((await post('/api/os/open', { path: os.tmpdir() })).status, 403)
  assert.equal(
    (
      await post('/api/integrations/launch', {
        kind: 'editor',
        target: worktree,
      })
    ).status,
    200
  )
  assert.deepEqual(opened, [[fs.realpathSync(worktree), true]])
  assert.equal(launched[0].target, fs.realpathSync(worktree))

  const started = await post('/api/git/operations', {
    path: worktree,
    operation: 'commit',
    files: ['draft.txt'],
    message: 'Save one changed file',
    trailers: [
      { token: 'Co-Authored-By', value: 'Pair Author <pair@example.test>' },
    ],
  })
  assert.equal(started.status, 202)
  let task = await started.json()
  for (let attempt = 0; task.status === 'running' && attempt < 50; attempt++) {
    await new Promise(resolve => setTimeout(resolve, 50))
    task = await (await get('/api/git/operations/' + task.id)).json()
  }
  assert.equal(task.status, 'completed', task.error || task.phase)
  assert.equal(git('show', 'HEAD:draft.txt').toString(), 'new file\n')
  assert.match(
    git('log', '-1', '--format=%B').toString(),
    /Co-Authored-By: Pair Author <pair@example\.test>/
  )
  assert.equal(
    git('status', '--porcelain').toString(),
    'RM old.txt -> renamed.txt\n'
  )

  assert.equal(
    (await post('/api/git/operation', { operation: 'stash' })).status,
    200
  )
  const { stashes } = await (await get('/api/branches/current')).json()
  assert.equal(stashes.length, 1)
  const stash = stashes[0].name
  const stashDiff = await (
    await get('/api/stash/diff', {
      stash,
      file: 'renamed.txt',
    })
  ).json()
  assert.match(stashDiff.patch, /\+new line/)
  assert.equal(
    (
      await post('/api/git/operation', {
        operation: 'stash-pop',
        values: [stash],
      })
    ).status,
    200
  )
  assert.match(
    fs.readFileSync(path.join(worktree, 'renamed.txt'), 'utf8'),
    /new line/
  )

  const remote = fs.mkdtempSync(path.join(os.tmpdir(), 'vibing-git-remote-'))
  t.after(() => fs.rmSync(remote, { recursive: true, force: true }))
  execFileSync('git', ['init', '-q', '--bare', remote])
  git('remote', 'add', 'origin', remote)
  const published = await post('/api/git/operation', {
    operation: 'publish-branch',
    values: ['origin', 'main'],
  })
  assert.equal(published.status, 200)
  assert.equal(
    execFileSync('git', [
      '-C',
      remote,
      'rev-parse',
      'refs/heads/main',
    ]).toString(),
    git('rev-parse', 'HEAD').toString()
  )
})
