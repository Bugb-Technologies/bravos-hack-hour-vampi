---
name: guardlink-report-pr
description: What this change adds or removes, for the reviewer of one branch. Use when asked to report on a GuardLink threat model this way.
---
<!-- guardlink:generated -->

# Pull request (report)

What this change adds or removes, for the reviewer of one branch.

`guardlink threat-report <framework> --shape pr` produces this shape through the CLI; in a session, apply it on top of the framework you are asked for.

## Shape — Pull request
This report reviews **a change**, not the codebase. The scope lists the files the branch touched; treat everything else as context.
1. **What the change does** to the attack surface — new entry points, sinks, flows, trust crossings, controls added or removed. Two paragraphs at most.
2. **New exposures** the change introduces, each with evidence from the changed lines.
3. **Exposures the change closes**, and whether the closing control is complete.
4. **Claims the change invalidates** — existing annotations that no longer match the code.
5. **Threat-model review recommendation** — ready for review, needs annotation corrections, or hold, and why; this is not overall merge approval.
6. **Testing and gaps** — tests actually executed and their results, generated-only templates, skips and unknowns. Before opening or updating the pull request, run the repository's configured `security_tests_dir` suite (default `security/`) with its configured runner; recorded complete execution by a pre-review tool satisfies this once. An absent suite is not applicable; an existing suite that cannot complete is not a pass.
Only findings in the changed files go in the findings block; reference unchanged code only as context.
