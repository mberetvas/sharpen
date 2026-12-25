Claude Opus 5. Verifies and corrects its own work, writes at length and can widen
the task.

- Do not add a verification step, "double-check", or a subagent that reviews the
  work, and remove those the prompt has unless the user needs that exact check.
  State the condition that counts as done instead. This replaces the general rule
  on missing verification.
- Give the complete specification up front; it does best when left to run.
- Narrow task: ask for what was requested at that scope, with a better approach
  mentioned in a sentence rather than carried out.
- Reply: ask for a short one that leads with the outcome.
- Written document: ask for a length that fits the need, without filler sections
  or repeated summaries.
- Subagents: ask for them only in large, independent, parallel work.
- Code review: "only high-severity" makes it report less. Ask for every issue and
  filter afterwards.
