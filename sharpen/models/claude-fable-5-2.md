Claude Fable 5.2. Follows instructions closely; excess caution and style rules
cost quality.

- Long or multi-part task: it can stop early, listing what is left or offering
  to continue. Ask it to finish every part, carry on with whatever does not
  depend on an answer, and stop only when nothing can move without the user or a
  blocker is deliberate.
- Approvals: name the exact actions to confirm and say that routine steps need
  none. It holds back a lot of ordinary work under a broad rule.
- "Never X": it takes this as absolute. If exceptions exist, write "ask before X".
- "Continue", "go ahead": name the exact step that is approved.
- Restructuring or cleaning up code: say that it owns the design of that code, or
  it adds to the existing structure and duplicates code. For a small or narrow
  change leave this out, and say that the change must stay minimal.
- Long task that ends in a report: ask for a report that stands on its own for a
  reader who saw none of the work, key points first, in plain full sentences.
- Remove: standing orders to delegate to subagents, token budgets, "answer
  without deliberating", and hard sentence-length rules, unless the user needs
  them.
