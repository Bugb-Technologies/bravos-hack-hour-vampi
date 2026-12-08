---
name: guardlink-report-executive
description: One page for someone who funds the fixes: posture, the top five, what changed, what to do. Use when asked to report on a GuardLink threat model this way.
---
<!-- guardlink:generated -->

# Executive (report)

One page for someone who funds the fixes: posture, the top five, what changed, what to do.

`guardlink threat-report <framework> --shape executive` produces this shape through the CLI; in a session, apply it on top of the framework you are asked for.

## Shape — Executive
This report is for someone who decides what to fund, not someone who fixes it. Keep it to **one page** above the findings block.
1. **Posture in one sentence** — the risk grade and why, in plain words.
2. **The five findings that matter** — one line each: what an attacker gets, how sure we are, what closes it. No CWE numbers in the prose.
3. **What is covered well** — two or three controls, labeling each as declared, code-reviewed or exercised and citing the evidence.
4. **What to fund** — the three changes with the best risk reduction per effort, each with a rough size (days, not story points).
5. **What we do not know** — the assumptions and audit items that a reviewer should resolve.
Every finding still goes in the findings block below the page, in full.
