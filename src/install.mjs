// Adds the hook to ~/.claude/settings.json next to what is there, or takes only this hook out again (--remove).
import { copyFileSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

export function change(settings, script, remove = false) {
  const s = structuredClone(settings), mine = h => JSON.stringify(h).includes('skill-picker') && JSON.stringify(h).includes('pick.mjs')
  const kept = (s.hooks?.UserPromptSubmit ?? []).map(g => ({ ...g, hooks: (g.hooks ?? []).filter(h => !mine(h)) })).filter(g => g.hooks.length)
  if (!remove) kept.push({ hooks: [{ type: 'command', command: `node "${script.replaceAll('\\', '/')}"`, timeout: 20, statusMessage: 'Picking skills' }] })
  s.hooks = { ...s.hooks, UserPromptSubmit: kept }; if (!kept.length) delete s.hooks.UserPromptSubmit; if (!Object.keys(s.hooks).length) delete s.hooks
  return s
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const file = join(homedir(), '.claude', 'settings.json'), remove = process.argv.includes('--remove'), old = existsSync(file) ? readFileSync(file, 'utf8') : '{}'
  const next = change(JSON.parse(old), join(dirname(fileURLToPath(import.meta.url)), 'pick.mjs'), remove) // stops here when the file is not valid JSON
  mkdirSync(dirname(file), { recursive: true }); if (existsSync(file)) copyFileSync(file, `${file}.before-skill-picker`)
  writeFileSync(`${file}.tmp`, `${JSON.stringify(next, null, 2)}\n`); renameSync(`${file}.tmp`, file)
  console.log(remove ? 'The hook is removed.' : 'The hook is installed. New prompts use it.')
}
