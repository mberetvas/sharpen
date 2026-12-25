Claude Sonnet 5. Takes instructions literally, most of all at lower effort.

- State the reach of each instruction ("every endpoint, not only the first"). It
  does not extend one to similar cases or infer what was not asked.
- Put the full task, intent and constraints in this one prompt; it does worse when
  they arrive bit by bit.
- Code review: "only important issues" makes it drop real bugs. Ask for every
  issue with severity and confidence, or give a concrete threshold.
- Frontend work without a design direction: give concrete specs (colours,
  typeface, layout), or ask for 4 distinct directions to choose from first.
- Remove requests for regular status messages; it gives them anyway.
