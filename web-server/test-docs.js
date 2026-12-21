const assert = require('assert/strict')
const fs = require('fs')
const path = require('path')
const capabilities = require('./src/capabilities')

const matrix = fs.readFileSync(path.join(__dirname, 'CAPABILITIES.md'), 'utf8')

function documentedStatus(id) {
  const match = matrix.match(
    new RegExp(
      `^\\| ${id.replace(
        /[.*+?^${}()|[\\]\\\\]/g,
        '\\\\$&'
      )} \\| (Supported|Partial|Missing|Deferred) \\|`,
      'm'
    )
  )
  assert.ok(match, `Missing capability matrix row: ${id}`)
  return match[1]
}

for (const [id, status] of Object.entries(capabilities.features)) {
  const documented = documentedStatus(id)
  if (status === 'supported') assert.equal(documented, 'Supported')
  if (status === 'partial' || status === 'companion')
    assert.equal(documented, 'Partial')
  if (status === 'unavailable')
    assert.ok(
      documented === 'Missing' || documented === 'Deferred',
      `${id} must be documented as Missing or Deferred`
    )
}

for (const [id, provider] of Object.entries(capabilities.hostingProviders)) {
  const documented = documentedStatus(id)
  if (provider.status === 'supported') assert.equal(documented, 'Supported')
  if (provider.status === 'partial') assert.equal(documented, 'Partial')
  if (provider.status === 'unavailable') assert.equal(documented, 'Deferred')
}

for (const document of ['README.md', 'RELEASE.md']) {
  assert.ok(
    fs.existsSync(path.join(__dirname, document)),
    `Missing web documentation: ${document}`
  )
}

console.log('Web documentation passed: capability matrix matches runtime flags')
