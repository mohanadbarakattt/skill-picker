// Everything personal (the sheet, settings, counters) lives in ~/.skill-picker, never in this folder.
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

export const HOME = process.env.SKILL_PICKER_HOME || join(homedir(), '.skill-picker')
export const DEFAULTS = {
  on: true,
  model: 'claude-haiku-5-5',
  haiku: true,        // false = free keyword search only
  daily: 60,          // most Haiku calls a day
  max: 3,             // most results for one prompt
  wait: 12,           // seconds before giving up on Haiku
  show: true,         // show a short line with what was picked
  roots: [],          // more folders with SKILL.md files
  claude: '',         // path of the claude program, when it is not found by itself
}
export const load = (name, or) => { try { return JSON.parse(readFileSync(join(HOME, name), 'utf8')) } catch { return or } }
export function save(name, data) {
  mkdirSync(HOME, { recursive: true })
  const f = join(HOME, name), tmp = `${f}.${process.pid}.tmp`
  writeFileSync(tmp, JSON.stringify(data)); renameSync(tmp, f)
}
export const config = () => ({ ...DEFAULTS, ...load('config.json', {}) })
