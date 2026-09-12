# Change workflow

1. Read `REFERENCE_MAP.md`, then the smallest owning files and their tests.
2. Write the failing test; run it; keep the failure text for the commit body.
3. Make the minimal root-cause change (grep every caller of a shared function first).
4. Synchronise runtime, editor, help, example, README table, CHANGELOG in the same diff.
5. Run `npm run check` and the focused test, then the tier the surface requires (see TESTING.md).
6. Present evidence as passed / failed / not run / substituted and commit only if authorized; do not ask again when authorization already covers it.

## Definition of Done by change kind

| Change                        | Also update                                                                |
| ----------------------------- | -------------------------------------------------------------------------- |
| new msg field or option       | NODE_GUIDE, help, example, CHANGELOG, runtime test, editor contract        |
| connection or close behaviour | ARCHITECTURE, RULES if an invariant moved, TROUBLESHOOTING, lifecycle test |
| dependency bump               | characterization tests first, CHANGELOG, README compatibility              |
| release                       | RELEASE.md checklist                                                       |

## Commits

One purpose per commit; body lists exact commands and counts; stage only in-scope files; no push without instruction.
