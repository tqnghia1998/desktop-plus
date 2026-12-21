// Bundles the desktop-plus web runtime into the Space App Vibing repository so
// the packaged app can launch it without a desktop-plus checkout on disk.
// Mirrors the paseo bundler: the output is committed build output that vibing
// ships inside server-bundle/scripts and spawns directly.
//
// Usage: node scripts/bundle-desktop-plus-web.mjs [output-dir]
// Run `DESKTOP_PLUS_VIBING_WORKSPACE=1 npm run build:web` first.

import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import MinimizerPlugin from 'minimizer-webpack-plugin'

const require = createRequire(import.meta.url)

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const outRoot =
  process.argv[2] ??
  path.resolve(root, '..', 'space-app-vibing', 'scripts', 'desktop-plus-web')

const builtins = new Set(
  require('node:module').builtinModules.flatMap(name => [name, `node:${name}`])
)

const serverEntry = path.join(root, 'web-server', 'server.js')
const publicDir = path.join(root, 'web-server', 'public')
const builtIndex = path.join(publicDir, 'index.html')
if (!fs.existsSync(builtIndex)) {
  throw new Error('Build the Vibing workspace renderer before bundling')
}
const manifest = JSON.parse(
  fs.readFileSync(path.join(publicDir, 'build-manifest.json'), 'utf8')
)
if (manifest.target !== 'vibing-workspace') {
  throw new Error(
    'Build the renderer with DESKTOP_PLUS_VIBING_WORKSPACE=1 before bundling'
  )
}
if (!/^[0-9a-f]{40}$/i.test(manifest.sha)) {
  throw new Error('Build the renderer with BUILD_SHA set to the fork commit')
}

const files = new Set()
const packages = new Set()
const unresolved = []

function resolveRelative(fromFile, spec) {
  const base = path.resolve(path.dirname(fromFile), spec)
  for (const candidate of [
    base,
    `${base}.js`,
    `${base}.json`,
    path.join(base, 'package.json'),
    path.join(base, 'index.js'),
  ]) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      return candidate
    }
  }
  return null
}

function resolvePackage(spec, fromDir) {
  // Bare specifier lookup, walking up node_modules dirs like node does.
  let dir = fromDir
  while (true) {
    for (const segments of [
      [dir, 'node_modules', spec],
      [dir, 'app', 'node_modules', spec],
    ]) {
      const pkgDir = path.join(...segments)
      if (fs.existsSync(path.join(pkgDir, 'package.json'))) return pkgDir
    }
    const parent = path.dirname(dir)
    if (parent === dir) return null
    dir = parent
  }
}

function copyPackage(pkgDir) {
  const relative = path.relative(root, pkgDir)
  if (packages.has(relative)) return
  packages.add(relative)
  copyDir(pkgDir, path.join(outRoot, relative))

  const manifest = JSON.parse(
    fs.readFileSync(path.join(pkgDir, 'package.json'), 'utf8')
  )
  for (const name of Object.keys(manifest.dependencies ?? {})) {
    const nested = path.join(pkgDir, 'node_modules', name)
    const depDir = fs.existsSync(path.join(nested, 'package.json'))
      ? nested
      : resolvePackage(name, path.dirname(pkgDir))
    if (depDir) copyPackage(depDir)
    else unresolved.push(`${relative} -> ${name}`)
  }
}

function copyDir(from, to) {
  if (fs.existsSync(to)) return
  fs.mkdirSync(path.dirname(to), { recursive: true })
  // Dugite ships relative git-core aliases. Node otherwise rewrites their
  // targets to absolute paths in this checkout while copying the package.
  fs.cpSync(from, to, { recursive: true, verbatimSymlinks: true })
}

function copyFile(from) {
  const relative = path.relative(root, from)
  if (files.has(relative)) return
  files.add(relative)
  fs.mkdirSync(path.dirname(path.join(outRoot, relative)), { recursive: true })
  fs.copyFileSync(from, path.join(outRoot, relative))
}

async function walk(file) {
  const relative = path.relative(root, file)
  if (files.has(relative)) return
  files.add(relative)
  const source = fs.readFileSync(file, 'utf8')
  const { code } = await MinimizerPlugin.terserMinify(
    { [relative]: source },
    undefined,
    {
      compress: {
        global_defs: { 'process.env.DESKTOP_PLUS_VIBING_WORKSPACE': '1' },
        passes: 2,
        toplevel: true,
      },
      mangle: false,
      format: { beautify: true, quote_style: 1 },
    }
  )
  const destination = path.join(outRoot, relative)
  fs.mkdirSync(path.dirname(destination), { recursive: true })
  fs.writeFileSync(destination, code + '\n')
  for (const match of code.matchAll(/require\('([^']+)'\)/g)) {
    const spec = match[1]
    if (spec.startsWith('.')) {
      const resolved = resolveRelative(file, spec)
      if (!resolved) {
        unresolved.push(`${relative} -> ${spec}`)
        continue
      }
      if (resolved.includes(`${path.sep}node_modules${path.sep}`)) {
        // Directory require into a package (../app/node_modules/dugite).
        const pkgRoot = findPackageRoot(path.dirname(resolved))
        if (pkgRoot) copyPackage(pkgRoot)
        else unresolved.push(`${relative} -> ${spec}`)
      } else {
        await walk(resolved)
      }
    } else if (!builtins.has(spec)) {
      const pkgDir = resolvePackage(spec, path.dirname(file))
      if (pkgDir) copyPackage(pkgDir)
      else unresolved.push(`${relative} -> ${spec}`)
    }
  }
}

function findPackageRoot(dir) {
  let current = dir
  while (true) {
    if (fs.existsSync(path.join(current, 'package.json'))) return current
    const parent = path.dirname(current)
    if (parent === current) return null
    current = parent
  }
}

fs.rmSync(outRoot, { recursive: true, force: true })
fs.mkdirSync(outRoot, { recursive: true })

await walk(serverEntry)
// Bare requires from web-server/ resolve through the bundle root, not
// app/node_modules (where the upstream app installs its dependencies).
const ignorePackage = resolvePackage('ignore', path.dirname(serverEntry))
if (ignorePackage)
  copyDir(ignorePackage, path.join(outRoot, 'node_modules', 'ignore'))
else unresolved.push('web-server/server.js -> ignore')
// Spawned by path for SSH credential flows, never required.
copyFile(path.join(root, 'web-server', 'ssh-askpass.js'))
// Built renderer, highlighter worker and static assets.
copyDir(publicDir, path.join(outRoot, 'web-server', 'public'))

// Prune heavyweight helpers from dugite's embedded Git that this embed never
// uses: git-lfs and the .NET runtime backing Git Credential Manager (~120MB).
// On macOS credential operations re-point GIT_EXEC_PATH at the system Git
// (only it carries the osxkeychain helper), so the bundled GCM is dead
// weight. Windows ships its own Git layout and relies on GCM, so keep it.
function pruneUnusedGitHelpers() {
  if (process.platform !== 'darwin') return
  const gitCoreDir = path.join(
    outRoot,
    'app',
    'node_modules',
    'dugite',
    'git',
    'libexec',
    'git-core'
  )
  if (!fs.existsSync(gitCoreDir)) return
  const prunePatterns = [
    /^git-credential-manager/,
    /^git-lfs/,
    /\.dll$/,
    /\.dylib$/,
  ]
  for (const entry of fs.readdirSync(gitCoreDir)) {
    if (prunePatterns.some(pattern => pattern.test(entry)))
      fs.rmSync(path.join(gitCoreDir, entry), { recursive: true, force: true })
  }
}
pruneUnusedGitHelpers()

if (unresolved.length > 0) {
  console.error('Unresolved requires:\n' + unresolved.join('\n'))
  process.exit(1)
}

// node_modules is ignored in Vibing, so ship the runtime dependencies as a
// tracked archive and expand them when creating the packaged server bundle.
execFileSync('tar', [
  '-czf',
  path.join(outRoot, 'runtime-node-modules.tgz'),
  '-C',
  outRoot,
  'node_modules',
  'app/node_modules',
])
fs.rmSync(path.join(outRoot, 'node_modules'), { recursive: true })
fs.rmSync(path.join(outRoot, 'app', 'node_modules'), { recursive: true })

let totalBytes = 0
function measure(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const child = path.join(dir, entry.name)
    if (entry.isSymbolicLink()) continue
    if (entry.isDirectory()) measure(child)
    else totalBytes += fs.statSync(child).size
  }
}
measure(outRoot)

console.log(`Bundled Desktop Plus Web into ${outRoot}`)
console.log(
  `${files.size} server files, ${packages.size} packages, ${(
    totalBytes /
    1024 /
    1024
  ).toFixed(1)} MB total`
)

// Vibing's root package.json is "type": "module"; the desktop-plus runtime is
// CommonJS, so pin the module type inside the bundle.
fs.mkdirSync(path.join(outRoot, 'app'), { recursive: true })
fs.copyFileSync(
  path.join(root, 'app/package.json'),
  path.join(outRoot, 'app/package.json')
)
fs.writeFileSync(
  path.join(outRoot, 'package.json'),
  JSON.stringify(
    { name: 'desktop-plus-web-bundle', type: 'commonjs', private: true },
    null,
    2
  ) + '\n'
)
fs.writeFileSync(
  path.join(outRoot, 'runtime-platform.json'),
  JSON.stringify({
    platform: process.platform,
    arch: process.arch,
    forkCommit: manifest.sha,
  }) + '\n'
)
console.log('Wrote bundle package.json (type: commonjs)')
