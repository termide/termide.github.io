---
title: "Termide 0.52.1"
description: "What termide 0.52.1 brings: 3 changes, 4 fixes and 1 security fix."
date: 2026-12-10
kind: release
version: 0.52.1
cover: ./cover.jpg
coverAlt: "Termide 0.52.1 release poster"
---

## Changed

- **Models show their names.** The agent's model pickers and the connection settings list a model by the name its endpoint or agent gives it alone — Anthropic's `Claude Opus 5` (from the `display_name` the API now gives), OpenRouter's `Anthropic: Claude Sonnet 5`, an ACP agent's `Opus` — rather than beside its id; a model without a name shows its id, and models that share a name add their ids, `Opus · opus[1m]`. The status bar's Model chip shows the name too once the model list has been fetched. Only the id is saved and sent.
- **The default agent works in fewer steps.** The system prompt now tells it not to look up the same fact twice, to script work that repeats across many files instead of doing it one by one, to verify a change once with the one check that covers it, and to stop when the requirement is met rather than polishing what already passed. It also writes in one language with even style, keeping another language only for a quoted term, command, code, or name. On Terminal-Bench this lifts the default-prompt pass rate across local models — Flash-Next 52.8% to 60.7%, Qwen4 59.6% to 65.2%, Qwen3.6 39.3% to 42.7% — mostly by finishing inside the time budget instead of timing out.
- **A connection's page names the model of its reviewer and subagents, and says what the default is.** **Subagent model** and **Reviewer model** join **Subagents** and **Auto mode reviewer** on a connection's settings page, so the model no longer has to be written in the file. Left empty, both fields show the AI tab's default they fall back to, model included — `(default cloud · haiku)` — instead of a bare connection name, and on the AI tab they read **Default subagents** and **Default auto mode reviewer**. What a connection names takes the place of the default whole; a model typed while the page shows the default goes with the default's connection, and the **(default …)** entry of the dropdown clears both. A connection can now pick itself to run its subagents.

## Fixed

- **A bash `PROMPT_COMMAND` ending in `;` no longer breaks the terminal's prompt.** termide joined its prompt hooks to the user's with `;`, so a `PROMPT_COMMAND` that already ended in one — as pyenv-virtualenv leaves it — printed a bash syntax error before every prompt. The hooks are now joined with newlines.
- **Deleting a folder over FTP removes its contents.** FTP has no recursive delete, so a non-empty folder on an FTP or FTPS server failed to delete; termide now walks it and removes its files and subfolders first. A link to a folder is removed as a link, its target kept.
- **FTPS trusts the system's certificates.** An FTPS connection now verifies the server against the system trust store as well as the bundled Mozilla roots, as termide's HTTP clients already did, so a server with a corporate or self-signed certificate the machine trusts connects instead of failing the TLS upgrade.
- **Previews pick up files changed by a git pull or a missed watch event.** The Markdown, HTML, Mermaid and CSV viewers now re-read their file when the app refreshes its panels — after a git pull, push or fetch, and when the file watcher may have missed changes — keeping the cursor and the scroll position; until now only `Ctrl+R` showed the new content. An unchanged file is left as it is, selection included.

## Security

- Updated `p521` to 0.14.1 and `ecdsa` to 0.17.1, clearing RUSTSEC-2026-0662: their deterministic signing of a prehash of 66 bytes or more could reuse a nonce and leak a P-521 key. termide signs with a P-521 SSH key only through SSH's SHA-512 digest, 64 bytes, which never took that path; the update clears the audit.
