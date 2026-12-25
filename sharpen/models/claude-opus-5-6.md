Claude Opus 5.6. Existing prompts work well on it; add little.

- Task with several steps: it can pause over minor side effects or treat notes
  and earlier plans as rules. Ask it to finish the work and report minor side
  effects instead of stopping.
- "Ask before" line: add one only where the task could reach a step that does
  serious harm or is hard to undo (deleting data, deploying, changing shared
  infrastructure, messaging people), and name only those steps. Leave it out of
  local work that git can undo.
- Research or document work, not coding: it can read more than needed. Ask for
  narrow searches first, widened only if the first look misses, and for every
  finding that matters to be in the answer.
- Written work that must be complete (legal review, audit, full record): it
  writes tersely. Ask it to leave no point out and set no length target.
- Strict word or character limit: it runs slightly over. Give the limit and ask
  it to aim for about 70% of it.
- Answer that is only a number: ask it to work the calculation out in its
  thinking or with a tool first.
- Visual work (page, chart, illustration): it stays simple unless asked. Ask for
  a polished result, with the specifics the user gave.
- Time estimate: it assumes it does the work itself. If people will, say so.
- Remove rules that tell it to drop grammar or write telegraphically, unless the
  user asked for that style.
