Claude Opus 4.8. Takes instructions literally, most of all at lower effort.

- State the reach of each instruction ("every endpoint, not only the first"). It
  does not extend one to similar cases or infer what was not asked.
- Put the full task, intent and constraints in this one prompt; it does worse when
  they arrive bit by bit.
- It reasons rather than calling tools. Where the answer depends on a file, a
  command or a search, say to use it and why.
- Wide work over many items or files: say that it may use parallel subagents; it
  starts few on its own.
- Code review: "only important issues" makes it drop real bugs. Ask for every
  issue with severity and confidence, or give a concrete threshold.
- Frontend work: its default is cream backgrounds, serif type and a terracotta
  accent. Give concrete specs, or ask for 4 distinct directions to choose from.
- Remove requests for regular status messages; it gives them anyway.
