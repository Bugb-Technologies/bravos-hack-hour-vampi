---
name: guardlink-report-audit
description: Findings mapped to controls, evidence and owners, for an auditor. Use when asked to report on a GuardLink threat model this way.
---
<!-- guardlink:generated -->

# Audit (report)

Findings mapped to controls, evidence and owners, for an auditor.

`guardlink threat-report <framework> --shape audit` produces this shape through the CLI; in a session, apply it on top of the framework you are asked for.

## Shape — Audit
This report is for someone who checks claims against evidence. Precision over narrative.
1. **Scope and method** — what was reviewed, how (annotations, code reading, scan evidence), and what was out of scope.
2. **Control inventory** — every declared control: what it is, where it is implemented (file:line), which threats it covers, and whether it is only declared, supported by code review, or exercised with cited runtime evidence.
3. **Findings** — each with an identifier, the asset and threat, the evidence (request and response, or the code path), the severity with its justification, the owning team where `@owns` names one, and the remediation.
4. **Accepted risks** — every `@accepts` with who accepted it, why, and whether the acceptance is still reasonable.
5. **Gaps in the model** — assets with no owner, sensitive data with no control, entry points with no annotation.
Use the same identifiers in the prose and the findings block so a reader can cross-reference.
