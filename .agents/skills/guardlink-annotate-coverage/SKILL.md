---
name: guardlink-annotate-coverage
description: The files with no annotations yet, entry points first. Use when asked to annotate a GuardLink threat model this way.
---
<!-- guardlink:generated -->

# Coverage (annotate)

The files with no annotations yet, entry points first.

`guardlink annotate --playbook coverage "<scope>"` runs this method through the CLI with the gate; in a session, follow it directly, then run `guardlink lint . --since HEAD` before you finish.

## Method — Coverage
**Purpose.** Review files with no recorded annotations, in the order that matters: entry points and sinks before helpers, and structure before claims.

### Phase 1 — Rank the unannotated files
The unannotated list is the annotation worklist (the prompt carries it; `guardlink unannotated` and `guardlink_unannotated` print it). Files left out of it — gitignored, generated or vendored per `.gitattributes`, excluded by `.guardlink/config.json`, minified bundles, build output, asset images — are outside this annotation worklist: do not annotate them. That exclusion says nothing about whether they were parsed or are secure. From the list, put first the files that receive input from outside (handlers, commands, consumers), then the ones that reach storage, the network or the shell, then everything else. A pure helper or a formatter may need nothing; record that decision in a `@comment` only when a reader would otherwise wonder.

### Phase 2 — Structure first
For each file, write the `@flows`, `@boundary` and `@handles` that place it in the model. Reuse existing asset ids; add a definition only for a component the model genuinely lacks.

### Phase 3 — Then claims, with the bar
Only after the file's flows are drawn, apply the `exploitable` method's evidence bar to its sinks. Write `@exposes` where all four fields hold, `@mitigates` where a control holds, `@audit` where you could not tell.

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
Never write `@accepts` or `@entitles`; preserve human-owned decisions and reproduction evidence. During an annotation-only review, flag unsupported claims with `@audit` for their owner; when maintaining code in the same change, correct or remove code-backed claims that the changed implementation invalidates. Preserve unchanged claims and unrelated tests. This annotation method writes no executable code. Do not annotate for the sake of coverage: a file with no security-relevant behaviour stays unannotated; that is not a security verdict. For routine changes use the diff method instead of repeating whole-tree coverage.

### Write nothing until the relevant path is read
Phases are ordered so that reading comes before claiming. Hold every candidate annotation in your notes until you have read the code path it describes end to end. Then write them all, coupled: exposure with its control or audit, the flows that carry the input, the boundary it crosses, the classification of what it touches, a `@comment` for anything a reader would otherwise have to rediscover.

### When to stop
Stop when every entry point in scope has been traced to its sinks and either annotated or recorded as reviewed with no supported exposure in a `@comment`. Do not pad: a file with nothing security-relevant gets nothing. Do not repeat what the model already says — extend it. End by running `guardlink validate .` and fixing what it reports. This completes annotation review, not behavioral testing. For developer checks next scope `guardlink_translate` (or `guardlink translate --stdout "<changed paths and threats>"`) to the change, review and validate the generated templates, then execute selected tests separately. Retain durable regression tests under the repository's configured suite (`security_tests_dir` in `.guardlink/config.json`, default `security/`) before review, even when a mitigation removes an exposure from future translation candidates.
