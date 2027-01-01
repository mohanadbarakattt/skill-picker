# Skill picker

You have hundreds of skills, commands and repos, and Claude forgets most of them. This reads each prompt you send to Claude Code and points Claude to the one to three that fit.

1. A free keyword search runs on your own computer. If one skill clearly wins, that is the answer.
2. If it is not sure, Claude Haiku reads your request and a short list, and picks. It runs through your own Claude Code, so there is no extra key.
3. Claude gets the names as a hint, next to your message.

## Install

Needs [Claude Code](https://claude.com/claude-code), signed in, and Node 20 or newer.

```
npm run sheet          # finds the skills and commands on this computer
npm run install-hook   # adds one hook to ~/.claude/settings.json and keeps a copy of the old file
```

To add your own GitHub repos to the sheet: `node src/sheet.mjs --mine` (needs `gh`). To take it out: `npm run remove-hook`. Keep the folder name `skill-picker`: the installer finds its own hook by it.

## What it costs

A Haiku answer takes about 2 to 4 seconds and uses a few thousand tokens. On a Claude plan it counts toward your plan's limits.

The brakes:

- Short answers ("yes", "ok do it"), commands and messages from programs are skipped.
- At most 60 Haiku calls a day, then only the free search.
- Haiku gets 12 seconds. After that your prompt goes on without a hint.
- Each thing is named once per conversation.
- It never installs, clones or runs a repo. Claude is told to ask you first.

## Settings

Put only what you want to change in `~/.skill-picker/config.json`:

```json
{ "on": true, "haiku": true, "daily": 60, "max": 3, "wait": 12, "show": true, "roots": ["C:/more/skills"] }
```

`"haiku": false` is the free mode. `"show": false` hides the line that tells you what was picked. `roots` are more folders with `SKILL.md` files.

## What is kept, and where

The sheet, the settings and the counters are in `~/.skill-picker`, not in this folder. Your prompts are not saved. When Haiku is asked, the first 1,500 characters of your prompt and the short list go to Claude, the same place your prompt goes anyway. With `--mine`, that list can hold names of your private repos.

The sheet is made again once a week. Run `npm run sheet` after you install something new.

## The repo list

`repos.json` holds well-known repos. Add a line with a name and tags, then run `node src/repos.mjs` to fill in the description and stars from GitHub, and `npm run sheet`.

## Tests

`npm test` is free. `node tests/quality.mjs` sends 24 real prompts to Haiku, with your own sheet.
