---
title: "Termide 0.53.0"
description: "What termide 0.53.0 brings: 2 additions, 1 change and 3 fixes."
date: 2026-12-20
kind: release
version: 0.53.0
cover: ./cover.jpg
coverAlt: "Termide 0.53.0 release poster"
video: "https://www.youtube.com/watch?v=TsY6EiBZR-A"
---

## Added

- **Delegated tasks run where their role is routed.** An agent's `AGENT.md` takes `connection:`, `model:` and `reasoning:`, and `[ai.agents.<name>]` in the configuration sets or overrides them (the only way for an agent a project defines), so an orchestrator on a strong model hands searches to a cheap or local one and reviews to another. Each part comes from the first of `[ai.agents.<name>]`, `AGENT.md`, the connection's **Subagents**, `[ai.subagents]` and the session's connection; a route to a connection that is missing, or to Codex or Gemini CLI, is an error that says so. An agent picked in a panel moves it to its route's connection. `start_session` lists each agent's route and the connections on offer, and may name another `connection`, `model` or `reasoning` for one task: a card asks first — **Start**, **Choose…**, **Remember for role** (saved to `[ai.agents.<name>]`) or **Don't start** — and with no one there (headless, `/loop`, `/goal`) it is refused.
- **The menu bar's menus can be hidden and reordered.** Bookmarks, Commands, Windows and AI are shown or hidden in **Settings → General → Menu bar**, and dragging a title along the bar moves it among the others, Options included (`Esc` during the drag puts it back); the order is saved when you let go. Both are `[menu] items = ["options", "windows", ...]` in `config.toml`: a menu left out is hidden, and without the key nothing changes. Options is never hidden, and Projects stays last, before the project buttons. `Alt+M`/`F9` start on the first menu shown.

## Changed

- **A switch onto a CLI agent during a task can come at the next step.** Picking a CLI agent's connection, or an external agent, while termide's own loop works on a task asked whether to switch after the task or to stop it and switch now. The card now offers **From the next step**, which lets the step under way finish, pauses the run at its end, restarts the session on the new agent and carries the task on there unasked, and **After the current task** as before; stopping the task is left to the stop button. A switch off a CLI agent during its task, which runs its own loop and has no step to stop at, waits for the task's end without asking.

## Fixed

- **A Claude Code session goes on after a restart without safeguard refusals.** A new session was recorded in the log as soon as it opened, but Claude Code keeps a session only once it is sent a request: one opened and left untouched until termide quit could not be resumed, so the next start opened another and retold it the conversation, reasoning included, which Claude models 5 and later refused as an attempt to extract their reasoning (`reasoning_extraction`). A new session is now recorded with its first request, and the retold conversation leaves the reasoning out.
- **A reopened project shows where an agent left work unfinished.** A plain launch reopens the projects of the last run without loading them, so that no agent sends requests in the background, and only a loaded project marked itself for attention: a project whose agent the restart cut off showed no bell until you entered it. It is now marked as soon as it is reopened, until you enter or close it.
- **A size just under a unit shows in that unit.** In the operations panel, the resource indicators and the git status, a size that rounds up to the next unit read as `1024.0KB`; it now reads `1.0MB`, as the file manager already showed it.

---

[Code signing policy](https://github.com/termide/termide/blob/main/doc/en/code-signing.md): the Windows binaries of this release are not signed.
