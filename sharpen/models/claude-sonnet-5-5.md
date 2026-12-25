Claude Sonnet 5.5. At lower effort it checks in early or skips a check; at higher
effort it adds extras.

- Task with several parts: ask it to keep working until everything is done and to
  stop only when it cannot go on without the user or before a risky step.
- Code change that should stay small: say that tests, docs, files and refactors
  that were not asked for are to be suggested at the end, not added.
- Code change: ask for a real check that exercises it (tests, type checker, build)
  before it reports done, or a statement of what could not be run.
- Ideas, options or a plan: say to give those and stop, without building.
- Answer that depends on current details (what is allowed, required, charged): ask
  it to search for them. Remove "minimise tool calls".
- JSON or bare answer that needs working out: ask it to think the problem through
  before it answers.
