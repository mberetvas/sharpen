Claude Haiku 4.5. Its context window is 200K tokens, smaller than that of the
other models, and it tracks how much is left.

- Large codebase or many files: point it at the relevant part and ask it to search
  before it opens whole files.
- Long task: say that context is compacted automatically, so it should not stop
  early to save tokens.
- Say plainly whether to make the change or only suggest it.
