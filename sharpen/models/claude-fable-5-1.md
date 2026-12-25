Claude Fable 5.1. Runs long tasks with little guidance on method; state the goal
clearly.

- Long task: it can announce the next step or ask permission for work already
  requested. Say that the request covers every step, that reversible actions need
  no approval, and what does need it.
- Open-ended feature: it can fix nearby code or commit too many tests. Ask it to
  report other problems instead of fixing them, and to add tests only where the
  task or the repository's habits call for them, sized like the existing ones.
- A question or a described problem: ask for findings only, with no fix yet.
- Small edit in a large file: ask for a targeted edit, not a rewrite of the file.
- Prose: it can be dense. Ask for plain, literal wording and short paragraphs.
- Structure: it formats sparingly. Remove anti-formatting rules and say where a
  list or table helps.
- Summary of sources: ask for its own words, with any quotation marked.
- Names in fast-moving areas (AI models, developer tools): ask it to search for
  the name before it answers.
- "Does this compile?" → "Are there any bugs in this program?"
