const assert = require('node:assert/strict')
const { execFileSync } = require('node:child_process')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { once } = require('node:events')
const { test } = require('node:test')
const { createServer } = require('./server')

test('Vibing serves status and diffs only for the bound worktree', async t => {
  const worktree = fs.mkdtempSync(
    path.join(os.tmpdir(), 'vibing-changes-test-')
  )
  t.after(() => fs.rmSync(worktree, { recursive: true, force: true }))
  const git = (...args) => execFileSync('git', args, { cwd: worktree })
  git('init', '-q')
  fs.writeFileSync(path.join(worktree, 'old.txt'), 'hello\n')
  git('add', 'old.txt')
  git(
    '-c',
    'user.name=Test',
    '-c',
    'user.email=test@example.test',
    'commit',
    '-qm',
    'seed'
  )
  git('mv', 'old.txt', 'renamed.txt')
  fs.appendFileSync(path.join(worktree, 'renamed.txt'), 'new line\n')
  fs.writeFileSync(path.join(worktree, 'draft.txt'), 'new file\n')

  const server = createServer({
    changesRepository: worktree,
    changesEntry: 'test-view',
    sessionToken: 'test-session',
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => new Promise(resolve => server.close(resolve)))
  const base = `http://127.0.0.1:${server.address().port}`
  const headers = { 'x-desktop-plus-session': 'test-session' }

  assert.equal((await fetch(base + '/api/status')).status, 403)
  const result = await fetch(base + '/api/status?path=/irrelevant', { headers })
  assert.equal(result.status, 200)
  const { workingDirectory } = await result.json()
  assert.deepEqual(workingDirectory.files.map(file => file.path).sort(), [
    'draft.txt',
    'renamed.txt',
  ])
  for (const [file, line] of [
    ['draft.txt', '+new file'],
    ['renamed.txt', '+new line'],
  ]) {
    const diff = await fetch(base + '/api/diff?file=' + file, { headers })
    assert.equal(diff.status, 200)
    assert.ok((await diff.json()).patch.includes(line))
  }
  assert.equal(
    (await fetch(base + '/api/diff?file=old.txt', { headers })).status,
    404
  )
  assert.equal((await fetch(base + '/api/history', { headers })).status, 404)
  assert.equal(
    (await fetch(base + '/api/git/operation', { method: 'POST', headers }))
      .status,
    404
  )
  assert.equal(
    git('status', '--porcelain').toString(),
    'RM old.txt -> renamed.txt\n?? draft.txt\n'
  )
})
