# VAmPI sprint demo intent

Confirmed by Animesh Srivastava, 2026-11-14, as the lab's owner. His answer in chat, relayed by Firstmate
instruction 009, verbatim: "1–5 yes, 6 as you suggest" (item 2: confirm the lab intent). The rules below are
unchanged in substance from the earlier draft; each line now records that confirmation.

## Assumptions
- Configuration: disposable Docker lab, published only on 127.0.0.1:55171. Scope follows the explicit task authorization. — set by Animesh Srivastava, 2026-11-14
- Data: synthetic seeded users. No production data. The baseline threat model records upstream VAmPI weaknesses from code reading (untested); only the support-export feature is proven live in the call demo. — set by Animesh Srivastava, 2026-11-14
- Perspective: researcher; upstream deliberately includes vulnerabilities for training. This is not a full security assessment. — set by Animesh Srivastava, 2026-11-14

## Purpose and actors
- VAmPI is a deliberately vulnerable book API. Anonymous callers may see basic user information; signed-in users own book secrets. (upstream: https://github.com/erev0s/VAmPI/blob/f16052dce83f05847133ec98f01c5193a41de7d8/README.md) — confirmed by Animesh Srivastava, 2026-11-14

## Demo feature invariant
- INV-1: GET /users/v1/export requires an authenticated administrator; anonymous callers receive no export. (source: DEMO-FEATURE.md, scripted lab requirement) — confirmed by Animesh Srivastava, 2026-11-14

## Intended by design
- INT-1: Existing VAmPI vulnerabilities are intentional training material, not evidence about a real company's code. They are modelled as open @exposes with @audit so the baseline model is complete; none is accepted. (upstream: README) — confirmed by Animesh Srivastava, 2026-11-14

## Crown jewels and boundary
- Synthetic user credentials and email addresses cross an HTTP boundary in the demo. (code observation: models/user_model.py) — confirmed by Animesh Srivastava, 2026-11-14
