---
name: guardlink-annotate-map
description: Architecture first: assets, flows, boundaries and data classes. Writes no exposures. Use when asked to annotate a GuardLink threat model this way.
---
<!-- guardlink:generated -->

# Map (annotate)

Architecture first: assets, flows, boundaries and data classes. Writes no exposures.

`guardlink annotate --playbook map "<scope>"` runs this method through the CLI with the gate; in a session, follow it directly, then run `guardlink lint . --since HEAD` before you finish.

## Method — Map
**Purpose.** Build the skeleton every other playbook reads: what the components are, how data moves between them, where trust changes hands, and what sensitive data each part touches. This pass writes **no `@exposes`** — tracing the relevant path comes before claiming a threat; persisting the graph first makes that trace reusable.

### Phase 1 — Inventory the components
Read the entry points (HTTP handlers, CLI commands, consumers, cron, listeners), the storage and the outbound calls. For each component that is not yet an asset, add one to the definitions file with a stable `#id` and a one-line description of what it is for. Reuse every existing id; never redefine one.

### Phase 2 — Trace the flows
For every entry point, follow the request to its sinks and write the path as `@flows` edges, one per hop, naming the mechanism (`via POST./login`, `via pg.query`, `via redis.set`). Extend the flows the model already has; do not restate them. A hop you cannot see in the code is not a hop.

### Phase 3 — Mark the trust changes
Where the caller's trust level changes — internet to app, app to database, service to service, app to vendor, code to spawned process — write a `@boundary` with what enforces the line (TLS termination, auth middleware, connection pooling, tokenisation). When you can see which side is less trusted, write it directed, `@boundary from <outer> to <inner>` — `from Client to #api`, `from #api to #db` — so a tester knows which side to probe from; write `@boundary between A and B` only when the direction is not visible in the code.

### Phase 4 — Classify the data
Where an asset stores, logs or forwards personal, financial, health or secret data, write `@handles <class> on Asset` with the fields by name. Where the code trusts something it never checks, write `@assumes`. Where you know the accountable team, write `@owns`.

### What not to write
No @exposes in this pass, and no `@confirmed` or `@mitigates` either: run the `exploitable` playbook next for exposures and mitigations. Only reproduction evidence can support `@confirmed`. Never write `@accepts` or `@entitles`; preserve human-owned decisions and reproduction evidence. During an annotation-only review, flag unsupported claims with `@audit` for their owner; when maintaining code in the same change, correct or remove code-backed claims that the changed implementation invalidates. Preserve unchanged claims and unrelated tests. This annotation method writes no executable code.

### Write nothing until the relevant path is read
Phases are ordered so that reading comes before claiming. Hold every candidate annotation in your notes until you have read the code path it describes end to end. Then write them all, coupled: exposure with its control or audit, the flows that carry the input, the boundary it crosses, the classification of what it touches, a `@comment` for anything a reader would otherwise have to rediscover.

### When to stop
Stop when every entry point in scope has been traced to its sinks and either annotated or recorded as reviewed with no supported exposure in a `@comment`. Do not pad: a file with nothing security-relevant gets nothing. Do not repeat what the model already says — extend it. End by running `guardlink validate .` and fixing what it reports. This completes annotation review, not behavioral testing. For developer checks next scope `guardlink_translate` (or `guardlink translate --stdout "<changed paths and threats>"`) to the change, review and validate the generated templates, then execute selected tests separately. Retain durable regression tests under the repository's configured suite (`security_tests_dir` in `.guardlink/config.json`, default `security/`) before review, even when a mitigation removes an exposure from future translation candidates.
