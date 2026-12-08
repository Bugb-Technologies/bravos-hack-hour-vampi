---
name: guardlink-annotate-verify
description: Re-read every existing claim against the code; flag what the code no longer supports. Use when asked to annotate a GuardLink threat model this way.
---
<!-- guardlink:generated -->

# Verify (annotate)

Re-read every existing claim against the code; flag what the code no longer supports.

`guardlink annotate --playbook verify "<scope>"` runs this method through the CLI with the gate; in a session, follow it directly, then run `guardlink lint . --since HEAD` before you finish.

## Method — Verify
**Purpose.** The model is a set of claims about code, and code moves. Read each claim in scope against what the code does today, and record where they disagree. This pass adds no new exposures unless the verification itself reveals one.

### Phase 1 — Read each claim with its code
For every `@mitigates`: does the named control still exist on this path, and does it still cover the asset against that threat? For every `@exposes`: is the path still reachable, is the sink still there, is the severity still right? For every `@flows` and `@boundary`: does the code still move data that way?

### Phase 2 — Record the disagreements
During an annotation-only review, flag another owner's unsupported claim with an `@audit` on the asset beside it that says what the claim asserts, what the code now does, and what should change (`"@mitigates names #input-validation but validateEmail() was removed in the refactor; the exposure is open again"`). When maintaining the implementation in this same change, correct or remove its invalidated code-backed claims instead; leaving an audit beside a stale mitigation is insufficient. Preserve human-owned decisions and historical reproduction evidence, and flag those for their owner when review is needed.

### Phase 3 — Close the loop
Where the verification shows a path that is now defended, write the `@mitigates` that names the control. Where it shows a new sink on a known path, apply the evidence bar and write the `@exposes` with its pair. Then run `guardlink verify --dry-run` and report what it says. This checks claims, not runtime behavior.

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
Never write `@accepts` or `@entitles`; preserve human-owned decisions and reproduction evidence. During an annotation-only review, flag unsupported claims with `@audit` for their owner; when maintaining code in the same change, correct or remove code-backed claims that the changed implementation invalidates. Preserve unchanged claims and unrelated tests. This annotation method writes no executable code. Explain substantive claim corrections in the change; retain evidence provenance and unrelated history.

### Write nothing until the relevant path is read
Phases are ordered so that reading comes before claiming. Hold every candidate annotation in your notes until you have read the code path it describes end to end. Then write them all, coupled: exposure with its control or audit, the flows that carry the input, the boundary it crosses, the classification of what it touches, a `@comment` for anything a reader would otherwise have to rediscover.

### When to stop
Stop when every entry point in scope has been traced to its sinks and either annotated or recorded as reviewed with no supported exposure in a `@comment`. Do not pad: a file with nothing security-relevant gets nothing. Do not repeat what the model already says — extend it. End by running `guardlink validate .` and fixing what it reports. This completes annotation review, not behavioral testing. For developer checks next scope `guardlink_translate` (or `guardlink translate --stdout "<changed paths and threats>"`) to the change, review and validate the generated templates, then execute selected tests separately. Retain durable regression tests under the repository's configured suite (`security_tests_dir` in `.guardlink/config.json`, default `security/`) before review, even when a mitigation removes an exposure from future translation candidates.
