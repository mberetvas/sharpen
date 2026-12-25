<p align="center">
  <img src="assets/header.jpg" alt="Claw'd, the Claude Code mascot, sharpening a giant pencil: scribbles go in, one clean line comes out" width="100%">
</p>

# sharpen

[![CI](https://github.com/mberetvas/sharpen/actions/workflows/ci.yml/badge.svg)](https://github.com/mberetvas/sharpen/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

**Turn a rough prompt into a clear one before you send it.** sharpen is a
[mod for Claude Code](https://code.claude.com/docs/en/plugins/mods/overview).

Type `/sharpen` and your draft, in any language. The rewrite, always in English,
lands in your prompt box and on your clipboard. Nothing is sent for you: read it,
edit it, then press Enter.

- **It uses your current session as context.** The recent conversation and your
  project's `CLAUDE.md` and `AGENTS.md` fill in what your draft leaves out, such as
  what "it" refers to. See [what it reads](#privacy-and-access).
- **The rewrite stays out of your session's context.** Its rules, the context it reads
  and its reply are not added to your conversation. Only the `/sharpen` line with your
  draft is, plus the rewritten prompt once you send it. The rewrite does count toward
  your usage.

For example, when the conversation is about `jobs/export.py`:

```text
/sharpen why is the nightly export so slow lately??
```

can become:

> Find out why the nightly export in `jobs/export.py` has become slower recently.
> Check the code and its recent git history, and any run logs you can find. Give
> the most likely cause with its evidence (`file:line`, commit or log line), say
> what you could not verify, and suggest a fix. Change nothing yet.

## Install

You need Claude Code 2.1.333 or later (check with `claude --version`) and access to
the rewriting model, Claude Sonnet 5.6 by default.

At the prompt of a Claude Code session in your terminal:

```text
/plugin install sharpen --marketplace mberetvas/sharpen
```

Or from a shell:

```bash
claude plugin install sharpen --marketplace mberetvas/sharpen
```

If you install from a shell while a session is open, run `/reload-plugins` in that
session.

sharpen is tested in the terminal. Mods also run in the Claude desktop app and the
VS Code extension, but sharpen has not been tested there.

## Use

| Command | What it does |
| --- | --- |
| `/sharpen <prompt>` | Rewrites the prompt |
| `/sharpen undo` | Puts your last original draft back in the prompt box, replacing what is there |

- If you typed something in the prompt box in the meantime, it is left alone and
  the rewrite is only on the clipboard.
- Anything the rewrite had to assume is shown as a note.
- If the rewrite fails, your draft goes back in the prompt box, or stays
  available through `/sharpen undo` when the box holds other text.
- `undo` remembers one draft, until the mod reloads or the session ends.

## Settings

Change them in `/config`, or with `/plugin configure sharpen@mberetvas`.

| Setting | Default | Meaning |
| --- | --- | --- |
| `model` | `claude-sonnet-5-6` | Model that rewrites the prompt |
| `window` | `20` | Recent conversation messages it reads; `0` for none |

The rules were tuned on Sonnet 5.6. In this repository's evals, Haiku 5.5 failed most
cases, mainly by writing far too much.

## Update or uninstall

```bash
claude plugin update sharpen@mberetvas
```

```bash
claude plugin uninstall sharpen@mberetvas
claude plugin marketplace remove mberetvas
```

## Privacy and access

Each `/sharpen <prompt>` sends one request, or two if the first reply is broken, to
the rewriting model through your own Claude Code login or provider. It counts
toward your usage. The request holds:

- your draft
- `CLAUDE.md` and `AGENTS.md` from the session's working folder, if they exist (the
  first 24,000 characters of each)
- the text of the last 20 messages (the first 2,000 characters of each), without
  tool calls or tool results
- the mod's own rules

The mod runs no shell commands, contacts no other service, writes no files and
collects no telemetry. It runs only when you call it.

**Check it yourself:** clone this repository and run
`claude plugin validate ./sharpen`. It lists every event the mod handles and every
call it makes, without running it.

**Secrets:** the rules tell the model to leave credentials out of the rewrite, but
your draft is sent as you typed it, and the model can miss one. Do not put secrets
in a draft, and read the rewrite before you send it.

**Untrusted projects:** a project's `CLAUDE.md` or `AGENTS.md` can influence the
rewrite. That is another reason to read it first.

Found a security problem? See [SECURITY.md](SECURITY.md).

## How it works

- `sharpen/rules.md` holds the rewrite rules, sent as the system prompt.
- `sharpen/models/` holds one guide per Claude model. The guide for your session's
  current model is added to the rules. A model without a guide gets the general
  rules only, and the result message says so.
- `sharpen/hooks/register.ts` is the mod itself.

The model guides were written on 2026-12-24 from Anthropic's per-model prompting
guides. Opus 4.6, Sonnet 4.6 and Haiku 4.5 have no guide of their own there, so theirs
draw on Anthropic's general best practices. The Opus 4.7 guide is inferred from the one
for Opus 4.8.

## Development

```bash
git clone https://github.com/mberetvas/sharpen.git
cd sharpen
claude --plugin-dir ./sharpen     # a session with your local copy
claude plugin validate --strict ./sharpen
claude plugin test ./sharpen
```

To change how prompts are rewritten, edit `sharpen/rules.md`; it is read at every
run. To support a new model, add `sharpen/models/<model-id>.md`.

The evals need [Bun](https://bun.sh) and a logged-in `claude`:

```bash
bun test evals            # tests of the checks, no model calls
bun evals/run.ts          # 20 drafts; costs money, about $0.40 at list price
bun evals/run.ts --help   # other rules, model, effort, one case, more runs
```

Each draft in `evals/cases.ts` goes through the request that `/sharpen` builds.
Code checks cover length, English, secrets, lost text and invented paths; a second
model grades whether the intent survived. Results vary between runs and not every
case passes every time, so compare rule changes with `--runs 2` or more. Results go
to `evals/results/`, which git ignores.

## Credits

- [prompt-master](https://github.com/nidhinjs/prompt-master) by Nidhin Joseph Nelson
  is a source of inspiration for the rewrite rules. It is MIT-licensed; its notice is
  in [THIRD_PARTY_NOTICES.md](sharpen/THIRD_PARTY_NOTICES.md).
- Anthropic's
  [prompting best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
  and per-model prompting guides are the other source.
- The header image is fan art of Claw'd, the Claude Code mascot, made with AI.

sharpen is an independent project. It is not made or endorsed by Anthropic. Claude and
Claw'd belong to Anthropic.

## License

[MIT](LICENSE)
