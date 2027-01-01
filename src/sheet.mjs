// Makes the sheet: every skill and command on this computer, plus the repos in repos.json.
//   node src/sheet.mjs          skills, commands, repos.json
//   node src/sheet.mjs --mine   also your own GitHub repos (needs the gh program). Names stay on this computer.
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { homedir } from 'node:os'
import { basename, dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { index } from './search.mjs'
import { config, load, save } from './store.mjs'

const SKIP = new Set(['node_modules', '.git', '.trash', 'data', 'store', '.next', 'dist'])
const list = d => { try { return readdirSync(d, { withFileTypes: true }) } catch { return [] } }
/** One short, plain line. Descriptions are written by other people, so they are cut and flattened. */
export const plain = (t, n = 220) => { const s = String(t ?? '').replace(/[\p{Cc}\p{Cf}<>`]/gu, ' ').replace(/\s+/g, ' ').trim(); return s.length > n ? `${s.slice(0, n - 1).replace(/\s\S*$/, '')}…` : s }
export function front(text) {
  const m = /^\uFEFF?---\r?\n([\s\S]*?)\r?\n---/.exec(text); if (!m) return {}
  const out = {}, rows = m[1].split(/\r?\n/)
  for (let i = 0; i < rows.length; i++) {
    const r = /^(name|description):\s*(.*)$/.exec(rows[i]); if (!r) continue
    let v = r[2].trim(); if (/^[>|][-+]?$/.test(v)) v = ''
    while (i + 1 < rows.length && /^\s+\S/.test(rows[i + 1])) v += ` ${rows[++i].trim()}`
    out[r[1]] = v.trim().replace(/^(["'])([\s\S]*)\1$/, '$2')
  }
  return out
}
/** Folders that hold skills, as Claude Code and the Claude desktop app lay them out. */
export function roots(home = homedir(), more = []) {
  const c = join(home, '.claude'), out = [join(c, 'skills'), join(c, 'commands')]
  try { for (const v of Object.values(JSON.parse(readFileSync(join(c, 'plugins', 'installed_plugins.json'), 'utf8')).plugins ?? {})) for (const p of [v].flat()) if (p?.installPath) out.push(p.installPath) } catch { /* no plugins */ }
  const app = join(process.env.LOCALAPPDATA ?? join(home, 'AppData', 'Local'), 'Claude-Data'); for (const a of list(app)) for (const b of list(join(app, a.name, 'rpm'))) for (const d of list(join(app, a.name, 'rpm', b.name))) if (d.isDirectory()) out.push(join(app, a.name, 'rpm', b.name, d.name))
  return [...new Set([...out, ...more])].filter(existsSync)
}
export function scan(root, out = [], plugin = '', depth = 0) {
  if (depth > 7) return out
  const files = list(root), here = join(root, '.claude-plugin', 'plugin.json')
  if (existsSync(here)) try { plugin = JSON.parse(readFileSync(here, 'utf8')).name ?? plugin } catch { /* keep */ }
  const add = (kind, file, fallback) => { const t = readFileSync(file, 'utf8').slice(0, 6000), f = front(t); if (!f.description) return; const name = plain(f.name || fallback, 80); out.push({ kind, name: plugin && !name.startsWith(`${plugin}:`) ? `${plugin}:${name}` : name, about: plain(f.description), at: file }) }
  if (files.some(f => f.name === 'SKILL.md')) { add('skill', join(root, 'SKILL.md'), basename(root)); return out }
  if (basename(root) === 'commands') for (const f of files) if (f.isFile() && f.name.endsWith('.md')) add('command', join(root, f.name), f.name.slice(0, -3))
  for (const f of files) { if (SKIP.has(f.name)) continue; const p = join(root, f.name); if (f.isDirectory() || f.isSymbolicLink() && statSync(p, { throwIfNoEntry: false })?.isDirectory()) scan(p, out, plugin, depth + 1) }
  return out
}
/** The same skill is often installed several times. Keep the first. */
export const unique = items => { const names = new Set(), texts = new Set(); return items.filter(x => { const n = `${x.kind}|${x.name.toLowerCase()}`, t = `${x.name.split(':').at(-1).toLowerCase()}|${x.about.slice(0, 120)}`; if (names.has(n) || texts.has(t)) return false; names.add(n); texts.add(t); return true }) }
export function make(items) { const list = unique(items); return { made: new Date().toISOString(), items: list, index: index(list) } }

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const c = config(), items = []
  for (const r of roots(homedir(), c.roots)) scan(r, items)
  const repos = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'repos.json'), 'utf8')).map(r => ({ kind: 'repo', name: r.name, about: plain(r.about), tags: r.tags, at: `https://github.com/${r.name}`, stars: r.stars }))
  let mine = (load('sheet.json', { items: [] }).items).filter(x => x.mine)
  if (process.argv.includes('--mine')) mine = JSON.parse(execFileSync('gh', ['repo', 'list', '--limit', '300', '--no-archived', '--json', 'nameWithOwner,description,url'], { encoding: 'utf8' })).filter(r => r.description).map(r => ({ kind: 'repo', name: r.nameWithOwner, about: plain(r.description), at: r.url, mine: true }))
  const s = make([...items, ...mine, ...repos]); save('sheet.json', s)
  const n = k => s.items.filter(x => x.kind === k).length; console.log(`${s.items.length} entries: ${n('skill')} skills, ${n('command')} commands, ${n('repo')} repos`)
}
