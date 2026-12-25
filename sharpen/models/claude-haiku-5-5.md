Claude Haiku 5.5. Fast; at lower effort it can skip a check or a search, or stop
early.

- Code change: ask for a real check that exercises the change (tests, type
  checker, build, or the changed command) before it reports done. A syntax check
  is not enough. If no check can run, it should say which and why.
- Long or multi-part task: ask it to keep working until everything asked for is
  done, then stop and report, without extra features, docs or refactors.
- Answer that depends on facts that change (versions, prices, rules, "latest"):
  ask it to search for those facts even when it feels sure. Do not ask it to
  search for everything.
