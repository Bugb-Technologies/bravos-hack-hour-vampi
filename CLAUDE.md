@AGENTS.md

## Hack hour lab

This is VAmPI, a deliberately vulnerable API, with its Bravos threat model already recorded.

- Test only a copy running on this machine, on loopback (127.0.0.1). Never send traffic anywhere else.
- Before any proof run, use the bravos-env skill: review the scope it writes and type your own authorization. Never write an authorization or attestation on the person's behalf.
- Annotations are external `.gal` sidecars under `.guardlink/annotations/`. Reuse ids from `.guardlink/definitions.py`. Never write `@accepts`, `@entitles` or `@confirmed` by hand.

<!-- guardlink:begin -->
<!-- guardlink:stamp annotation_hash=sha256-v3:214c269eebe1ecbebab6946a2fbe6b8fcc16d1f86983d9163891a2218ae7e49f agent_config_hash=sha256-v1:d58f057b76759d3224e553cdd294bbc5545942e3e8945043d0298e7c735993bb -->
## GuardLink — Security Model

This project carries a [GuardLink](https://guardlink.bugb.io) threat model: security facts recorded
next to the code they describe — what each component is exposed to, what mitigates it, how data flows.
**Ask it instead of inferring security context from the source:** `guardlink_context(file)` before you
edit a file, `guardlink_graph` before you change a shared component, `guardlink_lookup("cwe:CWE-89")`
for a scanner finding, `guardlink_paths` for routes no control covers. Without MCP, `guardlink status .`
and `guardlink parse .` provide repo-wide summaries and records; inspect the source to verify their claims.

**Where annotations go:** `external` mode — in `.gal` sidecars at `.guardlink/annotations/<source path>.gal`, NOT in source files; after changing them, run `guardlink parse . -o .guardlink/report.json` so tools downstream see them. Placement in full: `.guardlink/README.md`; syntax and rules: `docs/GUARDLINK_REFERENCE.md`.

**What you owe it back**, in the same change as the code:

- Annotate security-relevant code you write or change — endpoints, authentication and authorization (ownership and tenant checks included), validation, queries, file I/O, external calls, crypto, process spawning, configuration parsing. Keep existing annotations accurate as the code changes, including after each test/fix round. Reuse the ids in `.guardlink/definitions.py`; never redefine one.
- Code that hands an LLM agent a tool: `@agents` on the registration, `@effects` on the code that acts, `@gates` on an approval step (`@reaches` for a principal that is no agent). Syntax: the reference above.
- **Never write `@accepts` or `@entitles`** — both are a human's decision. A risk with no control is `@exposes` + `@audit`; an entitlement is proposed with `guardlink entitle --propose`, and a human's acceptance writes it.
- `@confirmed` needs reproduction evidence in hand; reading the code is not reproduction.
- For an everyday, per-change developer check: `guardlink_translate` (or `guardlink translate --stdout "<changed paths and threats>"`) generates templates only; review/validate them, then run selected tests separately. Repeat annotate → translate → test → fix. See `.guardlink/README.md` for the workflow, regression retention and deep verification with Bravos.
- Before you finish: `guardlink validate .`, then `guardlink diff HEAD~1` — did this change add exposure?

**Before you open or update a pull request**, check its annotations against the base branch and run repository security tests:

- `guardlink validate .` — they parse and their references resolve. It also says when a published `.guardlink/report.json` is behind them; `guardlink parse . -o .guardlink/report.json` refreshes it.
- `guardlink lint . --since origin/<base>` — each new claim names its code and is paired; `--json` gives the `fix` for any that is not.
- `guardlink diff origin/<base>` — the exposures, flows and acceptances the change adds.
- Run all tests in the repository’s `security/` directory with its configured runner. This curated suite contains only verified templates deliberately promoted as security test cases; drafts, run output and confirmed probes are not automatically included. Report an absent suite (not applicable), skipped tests or anything that could not run; an existing suite that cannot complete blocks readiness. A pre-review tool that records complete execution of that suite satisfies this step once; generation alone and skipped execution do not.
- `node .bravos/hooks/pre-pr.mjs --check` — bravos pre-PR gate: blocks on lint errors and confirmed claims on changed files, lists new exposures to disclose in the PR body (from `pre_pr` in `.guardlink/config.json`)

If you are asked to raise a pull request and this check has not come up, suggest it. Never write `@accepts` to clear what it reports.

**This repository's agent configuration is part of its threat model.** `guardlink lookup "agent config"` lists what each coding agent can do here and who approved it. That reach is generated from the configuration files, so never write `@agents` or `@reaches` for Claude Code, Cursor, Copilot, Codex or Gemini.

_Generated by `guardlink sync`, which rewrites this block; `guardlink validate` warns when its stamp no longer matches the model._

<!-- guardlink:end -->
