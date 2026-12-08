---
name: guardlink-annotate-chains
description: Start from the open exposures and follow the flows: what does each one let an attacker do next? Use when asked to annotate a GuardLink threat model this way.
---
<!-- guardlink:generated -->

# Chains (annotate)

Start from the open exposures and follow the flows: what does each one let an attacker do next?

`guardlink annotate --playbook chains "<scope>"` runs this method through the CLI with the gate; in a session, follow it directly, then run `guardlink lint . --since HEAD` before you finish.

## Method — Chains
**Purpose.** Find the threats that are not visible from any one place: an exposure that only matters because of what it reaches, and a path an attacker can walk from a small foothold to a large impact.

### Phase 1 — Start from what is already open
Take the open exposures the model lists (and any you find with the `exploitable` method on the way). For each one, name what the attacker holds after exploiting it: a token, a file path, a redirect, a row they should not see, a process, a queue message.

### Phase 2 — Follow the flows
From that foothold, follow the `@flows` out of the asset. At each next asset ask: does what the attacker now holds reach this component as trusted input? Can it read, write, execute or impersonate here? A trust boundary that the first exposure already crossed is not a defence for the second hop.

### Phase 3 — Verify the hop
Read the receiving code. Confirm the second asset treats the value as trusted (no re-validation, no re-authorisation, no origin check). Drop the hop only when the re-check covers the attempted transition; write a `@mitigates` naming that coverage.

### Phase 4 — Write the chain
GuardLink has no verb for "A enables B" yet, so write a chain as its parts: the `@exposes` at each hop with the four evidence fields, the `@flows` edges the foothold travels along, and a `@comment` at the first hop that names the whole chain in order (`"Chain: #upload path traversal → #worker reads attacker file → #config parsed with secrets"`). The severity of the first hop estimates the potential impact where the chain ends, within the threat's declared band. The chain and its flow edges are source-backed claims; only an exercised chain is a test result.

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
Never write `@accepts` or `@entitles`; preserve human-owned decisions and reproduction evidence. During an annotation-only review, flag unsupported claims with `@audit` for their owner; when maintaining code in the same change, correct or remove code-backed claims that the changed implementation invalidates. Preserve unchanged claims and unrelated tests. This annotation method writes no executable code. Do not invent a hop: every edge in a chain is a flow you read in the code.

### Write nothing until the relevant path is read
Phases are ordered so that reading comes before claiming. Hold every candidate annotation in your notes until you have read the code path it describes end to end. Then write them all, coupled: exposure with its control or audit, the flows that carry the input, the boundary it crosses, the classification of what it touches, a `@comment` for anything a reader would otherwise have to rediscover.

### When to stop
Stop when every entry point in scope has been traced to its sinks and either annotated or recorded as reviewed with no supported exposure in a `@comment`. Do not pad: a file with nothing security-relevant gets nothing. Do not repeat what the model already says — extend it. End by running `guardlink validate .` and fixing what it reports. This completes annotation review, not behavioral testing. For developer checks next scope `guardlink_translate` (or `guardlink translate --stdout "<changed paths and threats>"`) to the change, review and validate the generated templates, then execute selected tests separately. Retain durable regression tests under the repository's configured suite (`security_tests_dir` in `.guardlink/config.json`, default `security/`) before review, even when a mitigation removes an exposure from future translation candidates.
