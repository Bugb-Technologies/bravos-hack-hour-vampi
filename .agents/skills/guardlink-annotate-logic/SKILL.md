---
name: guardlink-annotate-logic
description: Business logic: the invariants the product must keep, checked along each user journey, not only dangerous calls. Use when asked to annotate a GuardLink threat model this way.
---
<!-- guardlink:generated -->

# Logic (annotate)

Business logic: the invariants the product must keep, checked along each user journey, not only dangerous calls.

`guardlink annotate --playbook logic "<scope>"` runs this method through the CLI with the gate; in a session, follow it directly, then run `guardlink lint . --since HEAD` before you finish.

## Method — Logic
**Purpose.** Pattern methods find dangerous calls; this one finds broken rules. Read what the product promises its users, then check that the code keeps each promise on every path that could break it. A cross-tenant read, a self-approved refund, a skipped checkout step or a role granted above the granter's own are all ordinary calls made by the wrong caller, in the wrong state or in the wrong order.

### Phase 1 — Learn the intent
Read the product's intent before the code: an intent file if the repository has one (`.guardlink/intent.md`, or what the owners wrote in the README and docs), the roles and permission code, the data models and anything that moves money or other users' data. Write down: the actors (`@actor`), the assets that matter most and their data class (`@handles`), the rules that must never break, and what the product does on purpose that only looks dangerous. Add each rule as a threat in the definitions file with a stable id (`@threat Cross-tenant read (#inv-tenant-isolation) [high]`), reusing ids that exist. If nothing says what is intended, ask the owners before rating anything as critical.

### Phase 2 — Walk the journeys
For each rule, list the journeys that could break it — signup, invite, role change, checkout, refund, export, delete, admin action — and walk each one step by step from its entry point. At every step that changes state, ask what it assumes about the caller and the step before: that the caller owns the record, belongs to the tenant, holds the role, that the record is in the right state, that the amount or count is within limits, that the step is not repeated or raced.

### Phase 3 — Check each assumption in the code
For each assumption, find the check that enforces it on this path: an ownership or tenant filter in the query, a role check before the grant, a state guard before the transition, a limit before the write, an idempotency key or lock around it. A check on another path does not protect this one. A check that holds → `@mitigates <Asset> against #inv-… using #<control>`. A check that is missing or bypassable and meets the bar → `@exposes <Asset> to #inv-…`. A check you could not establish → `@audit`.

### Phase 4 — Write
Write the coupled block beside the code that makes the state change: the claim, its pair, the `@flows` of the journey, the `@boundary` the caller crossed, and a `@comment` naming the rule the code keeps. Where the code does something dangerous on purpose and the intent says so, write no exposure: write an `@audit` citing the intent and annotate the guard that should hold around it. Where it looks intended and nothing says so, write an `@audit` that asks "intended?" with your reason, for the owners to answer.

### The evidence bar for a business-logic claim
A logic flaw rarely has a dangerous call. Its sink is the **state change** — the write, the transfer, the role grant, the status move — and its absent control is the **missing check** on who may make that change, in which state, for how much, how often. An `@exposes` against an invariant names the four fields in those terms: the entry point (route or command), the input the caller controls (the id, the amount, the target role, the step skipped), the state change by function name, and the check that is missing or bypassed (`"POST /refunds reads order_id from the body and issueRefund() credits it without checking order.status == APPROVED or order.owner == caller"`). Something the product does on purpose is not an exposure: record it as intended where the owners say so, and write an `@audit` that asks "intended?" when they have not.

### The evidence bar — what an @exposes must carry
An `@exposes` is a claim that an attacker can reach this code with input they control and that nothing in the path stops them. Write one only when you can name all four:
1. **Entry point** — the handler, command, consumer or listener where the input arrives (function name, route or file:line).
2. **Input** — the field, parameter, header or file the attacker controls.
3. **Sink** — the call where it does damage (the query builder, the exec, the template, the file write), by name.
4. **Absent control** — what would have stopped it and is not there, or is there and is bypassed.
Put those four in the description, in the code's own names. "Input not validated" fails the bar; "req.body.email reaches findUser() query builder at db.ts:40 with no parameterisation" meets it.

If you cannot name all four after reading the path, it is not an `@exposes`. Write an `@audit` on the asset saying what you saw and what you could not establish. A doubt recorded as an audit is useful; a doubt recorded as an exposure is noise that costs someone a triage.

Severity estimates the potential worst case supported by the source path; label runtime-observed impact separately. An exposure never outranks the threat's declared severity: a threat declared `[medium]` does not get a `[critical]` instance without a definition change. Within that band, rate the instance by impact (what the asset holds — its `@handles` class), reach (who can get to it: public, signed-in, admin-only, internal) and ease (the preconditions), and when you rate it below the threat's band say why in the description (`"low: reachable only by an admin, by design"`).

`@confirmed` is reserved for evidence in hand — a request and its response, a reproduction, a scan with proof. Reading the code or generating a template is not reproduction.

Never write `@accepts` — accepting a risk is a human decision. Never write `@entitles` — propose it with `guardlink entitle --propose` instead. Never write a lone `@exposes`: pair it with the `@mitigates` that covers it, or the `@audit` that flags it.

### What not to write
Never write `@accepts` or `@entitles`; preserve human-owned decisions and reproduction evidence. During an annotation-only review, flag unsupported claims with `@audit` for their owner; when maintaining code in the same change, correct or remove code-backed claims that the changed implementation invalidates. Preserve unchanged claims and unrelated tests. This annotation method writes no executable code. Do not turn a by-design feature into an exposure, or an exposure into "by design" on your own judgment: the owners decide what is intended.

### Write nothing until the relevant path is read
Phases are ordered so that reading comes before claiming. Hold every candidate annotation in your notes until you have read the code path it describes end to end. Then write them all, coupled: exposure with its control or audit, the flows that carry the input, the boundary it crosses, the classification of what it touches, a `@comment` for anything a reader would otherwise have to rediscover.

### When to stop
Stop when every entry point in scope has been traced to its sinks and either annotated or recorded as reviewed with no supported exposure in a `@comment`. Do not pad: a file with nothing security-relevant gets nothing. Do not repeat what the model already says — extend it. End by running `guardlink validate .` and fixing what it reports. This completes annotation review, not behavioral testing. For developer checks next scope `guardlink_translate` (or `guardlink translate --stdout "<changed paths and threats>"`) to the change, review and validate the generated templates, then execute selected tests separately. Retain durable regression tests under the repository's configured suite (`security_tests_dir` in `.guardlink/config.json`, default `security/`) before review, even when a mitigation removes an exposure from future translation candidates.
