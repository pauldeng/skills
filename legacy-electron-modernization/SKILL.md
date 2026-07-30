---
name: legacy-electron-modernization
description: >
  Playbook for bringing an old, abandoned, or long-unmaintained Electron
  desktop application up to a modern, secure, maintainable baseline —
  dependency upgrades, Electron security hardening (contextIsolation,
  sandbox, CSP, IPC validation), dead-code and legacy-surface removal,
  packaging/build modernization, and the verification discipline that
  catches what a confident-sounding "done" claim misses. Use this whenever
  the user is forking, resurrecting, reviving, or modernizing an old
  Electron app, migrating one off deprecated APIs or EOL Electron/Node
  versions, auditing one for security issues, or asks you to "bring this
  up to date," "make this production-ready," or "clean up this legacy
  codebase" for any Electron project. Distilled from real mistakes made
  (and caught) across a full multi-phase modernization of a real
  abandoned Electron app — read this before repeating them.
---

# Legacy Electron App Modernization

This is a debrief, not a theory. Every lesson below came from something that
actually went wrong (or almost did) during a real staged modernization of an
abandoned Electron desktop app — caught by a reviewer, a test, or the user,
sometimes several turns after the responsible agent had already reported
the work as verified. Read it once fully before starting; the phase
ordering and the "verify empirically, not aspirationally" thread run
through everything else here.

## The one thing to internalize first

**A confident summary is not verification.** The single most common failure
pattern across every session mined for this skill was an agent (sometimes
this one, sometimes a different AI tool, sometimes a human-in-the-loop
review of either) stating something was removed/fixed/tested/verified when
it had only been _configured_, _attempted_, or _partially_ done. Every
category below is a variation on that theme. The fix is always the same
reflex: **go look at the actual artifact** — the built/packaged output, not
just the source; the test's actual assertion, not just its name; the
resolved config, not just the file you edited; the environment's actual
state (`echo $DISPLAY`, `uptime`, `node -v`), not the explanation that
sounds plausible.

## Phase order — do not rearrange this

1. **Scope and contain first.** Security exposures, legal/license
   provenance problems, and unreachable-but-dangerous dead code get fixed
   or deleted _before_ anything else. Upgrading or polishing code that's
   about to be deleted wastes the upgrade.
2. **Strip cruft the fork doesn't need** before upgrading what remains —
   dead product surfaces, abandoned CI platforms, duplicate package
   managers, telemetry nobody asked for. Removing 30% of the dependency
   tree before the upgrade pass means 30% less to upgrade.
3. **Upgrade dependencies and modernize APIs.**
4. **UI/UX, performance, and packaging polish.**
5. **Verification and fine-grained commits are continuous through all of
   the above, not a step at the end.** Every phase gets its own
   typecheck/lint/test/build pass before moving on, and every logically
   distinct change gets its own commit — don't let four unrelated fixes
   pile up in one file's diff and then have to be surgically split apart
   later (see "Splitting tangled commits" below; it's possible, but it's
   backwards-looking work you can avoid by committing as you go).

## Phase 0 audit checklist

Before touching a single dependency, audit the fork for the things that
actually accumulate in an abandoned-then-resurrected desktop app. Recently
active git history does **not** mean recently modernized — a fork can have
plenty of commits and still be full of untrusted, undocumented scope creep
(random feature additions nobody asked for, half-finished experiments);
audit recent activity as surface area to review, not progress already made.

- **License and legal provenance, as a hard blocker.** Read the actual
  `LICENSE.md` text — don't trust `README.md` or `package.json`'s
  `license` field to match it. A prior session on this project found the
  real license text (mangled by an earlier unreviewed AI-generated PR)
  actively contradicted what every other file claimed, and forbade even
  private modification. This blocks everything else until resolved.
- **CI privilege model.** Look for `pull_request_target` (or equivalent)
  running untrusted PR code with write-level secrets, auto-publish
  credentials that fire from CI without an explicit opt-out, and any
  workflow step that can be triggered by an external contributor with
  access to signing keys or publish tokens.
- **Tracked secrets and signing material.** Certificates, `.p12`/`.pfx`
  files, API keys — anything committed to git history. Removing them from
  tracking only stops _future_ exposure; say so explicitly rather than
  implying the past exposure is undone, especially if the repo is public
  or forked from a public upstream.
- **Electron security posture.** `nodeIntegration`, `contextIsolation`,
  `sandbox`, unrestricted `will-navigate`/`new-window`/`setWindowOpenHandler`,
  whether the preload script exposes a generic "invoke anything" bridge
  instead of narrow typed methods, whether IPC handlers validate the
  sender frame.
- **Dev-only escape hatches reachable in production.** `--remote-debugging-port`,
  `--no-sandbox`, a `isDev()`/`isDebug()` helper that trusts a CLI flag or
  env var alone instead of a platform-verified signal
  (`app.isPackaged`) — see "Fail-open security defaults" below.
- **Telemetry, crash reporting, and logging that leaks PII** — especially
  anything that survived an earlier "telemetry removed" pass; a second
  reviewer pass on this project found ungated diagnostic logging the
  implementer's own verification had missed.
- **Duplicate package managers or lockfiles** (Yarn lockfile next to an npm
  one, for instance) — pick one, remove the other's lockfile and any CI
  step that still installs with it.
- **Obsolete/abandoned tooling**: CI platforms nobody uses anymore, a lint
  config for a tool that's since been replaced, build scripts referencing
  deleted infrastructure.
- **Kitchen-sink dependencies.** A rich-text or code-editor library
  pulling in hundreds of unused language modes/themes is a classic
  Electron-app bloat source. Consider whether the actual usage is narrow
  enough to replace with a native element (`<textarea>`, a plain
  `contenteditable`) rather than trading one large dependency for another.

## Common mistake categories, generalized

Each of these actually happened. They're grouped by root pattern so the
_shape_ of the mistake transfers to a different codebase even though the
specific names won't.

### "Removed" claims that only touched config, not files

A task like "remove the Store/Snap distribution channel" gets marked done
because the build target stops producing that artifact — but the icon
assets, generator scripts, and entitlement files for it sit untouched and
now unreferenced by anything. **Grep for the removed thing's name across
the whole repo after claiming it's gone**, not just in the one config file
you edited. The same applies to a UI feature, a CI job, or a dependency —
"it doesn't run anymore" and "it's gone" are different claims.

### Dead code hiding behind a "no fix available" excuse

A vulnerability scanner flags a dependency; the excuse on file is "still
needed for feature X." Trace whether the vulnerable version is _actually_
reachable from live code before accepting that excuse. On this project, a
critical `protobufjs` CVE was blamed on a legacy protocol decoder — but
that decoder actually used its own bundled, unaffected version, and the
vulnerable one was only reachable through an entirely unused code path
nothing in the live app wired up. Deletion of genuinely dead code beats
waiting on an upstream fix, every time — confirm it's dead first (no
imports, no dynamic `require`/`import()` reaching it, not referenced by
any build target), then delete rather than patch around it.

### Hand-rolled replacements that regress the original's edge cases

Removing a dependency and replacing its one used function with a few lines
of hand-written code is usually the right call (see the ponytail-style
"stdlib/native before dependency" instinct) — but only if the replacement
actually covers what the dependency covered. Three real regressions from
one modernization pass: a hand-rolled string-escaping replacement for a
small utility library only escaped the first occurrence in a multi-part
key; a clipboard-copy replacement using a raw browser API broke in
contexts where that API isn't guaranteed to exist; and a locale-formatting
library replacement silently dropped support for most of the original
library's locales down to a hidden fallback. **When you remove a
dependency, write down what it actually did (read its source/tests if
it's small) before replacing it, and test the replacement against the
_same_ range of inputs, not just the one path exercised in manual
testing.**

### Wrong assumptions about platform-specific derivation rules

A legacy-data migration assumed the old application's data directory was
named after `package.json`'s `name` field — but Electron (and most
platform conventions) actually derive the user-data path from the
product's _display_ name, which can differ (a hyphenated package name vs.
a spaced product name). The migration would have silently found nothing
and started every real user over from scratch. **Before writing migration
logic for platform-specific paths (data dirs, config dirs, registry keys,
`.desktop` file naming), verify the exact derivation rule the platform
actually uses — don't infer it from whichever manifest field happens to
be in front of you.** The same caution applies to any "old tool's default
version/path/convention" assumption — check it against current reality,
not memory of how it usually works.

### Fail-open security defaults

A security check that's supposed to _reject_ an unsafe condition, written
so its guard only fires when the unsafe condition is _positively
detected_ — leaving the unset/undefined startup state (before anything has
been positively confirmed either way) silently accepted. Concretely: an
IPC sender-trust check that only rejects a message when a trusted frame
exists _and_ doesn't match — meaning before any trusted frame is ever
recorded (e.g., at app startup), everything is accepted by default. Audit
every security predicate's behavior in its _unset_ state, which is usually
the actual state at boot — that's the state most likely to be missed
because it's not the branch anyone writes a test for.

### A "wait for one async callback to fire, gate future work on it" pattern that can get stuck forever

Any code shaped like: set a flag to "busy," schedule a callback (interval
timer, `requestIdleCallback`, `postMessage`, an IPC round-trip), and only
reset the flag inside that callback — with nothing else that can reset it
— is a latent permanent-stall bug. `requestIdleCallback`'s own documented
`timeout` option is supposed to guarantee invocation, but that guarantee is
not reliably honored in every runtime state (an occluded or backgrounded
window is the most likely culprit); if it just never fires once, the flag
never resets and every future scheduling attempt silently no-ops for the
rest of that object's lifetime — this can look exactly like "network is
slow" or "app is unresponsive" from the outside, and waiting longer never
fixes it (that's the tell that distinguishes a real stall from ordinary
slowness — a slow path eventually completes if you wait long enough; a
stuck one never does, no matter how long you wait). The fix is a plain
`setTimeout` backstop racing the scheduled callback, guarded so whichever
fires second is a no-op — and the same discipline for any `try`/`finally`
gap: if the scheduled work can throw, the flag reset needs to be in a
`finally`, not the last line of the happy path.

### Stale packaged output surviving a "removed" claim

Old UI strings or license text kept shipping in the actual built bundle
after being deleted from source, because the bundler wasn't configured to
clean its output directory before rebuilding. **After any "removed X"
claim in a bundled/packaged app, inspect the actual built or packaged
output for X** (grep the built JS, list the packaged locales directory,
`find` the packaged `node_modules` for an excluded package) — not just the
source tree.

### Orphaned test/config that references something already removed

After removing a feature and its CLI flags, the test file and npm script
that exercised it survived, permanently broken, because the regression
guard scanning for reappearing removed surfaces explicitly excluded the
`spec/`-style test directories from its scan (to avoid false positives on
test fixtures that intentionally mention the removed thing) — which
created exactly the blind spot where a real leftover would go unnoticed.
Whenever a policy/regression guard has an exclusion, that exclusion is
itself worth auditing periodically for things that should have been swept
up by it.

## Verification gaps to never repeat

- **A zero or suspiciously-low test count is not "tests passed."** Running
  the wrong Node/tool version can make a test runner fail at require-time
  before executing a single test, exit non-zero-looking-successful, or in
  the worst case appear to succeed with 0 tests collected. Always compare
  the test count against a known-good baseline, and confirm the toolchain
  version actually matches what the project pins, not just what happens
  to be on `PATH`.
- **A CLI wrapper can silently swallow forwarded flags.** Some package-manager
  `exec`/`run` wrappers need an explicit `--` separator before
  passthrough arguments; without it, flags meant for the underlying tool
  (like "don't publish," "output directory") can be silently dropped while
  the wrapper still exits 0. Confirm the _actual_ command the underlying
  tool received (its own verbose/debug log), not just the wrapper's exit
  code.
- **Regex or substring-based policy/regression tests can rubber-stamp
  unsafe code.** A containment test that accepts a security-sensitive
  code path merely because a particular substring appears anywhere nearby
  (e.g., accepting an external-URL handler as "safe" because the literal
  string `https:` appears somewhere in the file, regardless of whether
  it's actually enforced) gives false confidence. Prefer parsing/executing
  the actual control flow where feasible; where a string/regex check is
  the only practical option, make it as structurally specific as possible
  and periodically re-audit what it would and wouldn't catch.
- **"Verified" claims need to name what actually couldn't be checked.**
  Sandbox enforcement, a portable Windows executable's ability to actually
  launch, a Flatpak's ability to actually run under `flatpak run` — all of
  these can be _built_ and inspected without ever being _exercised_, for
  environment reasons (no root to fix a SUID helper's permissions, no
  Windows/Wine host, no display). State plainly which half happened and
  which didn't, in the same sentence — "built and inspected, not launched"
  — rather than letting "built successfully" imply more than it does.
- **A verification report's own numbers deserve independent
  recomputation**, not a trust pass. A claimed capacity, file count, or
  test-case count is exactly the kind of detail that's wrong because of
  an arithmetic slip or an unquoted glob silently matching fewer files
  than intended — recompute it from the source, don't just repeat it.
- **Test names can overclaim what they actually cover.** A test titled
  "simulates an interrupted migration" that can't actually construct a
  half-written file (because the atomic-write design makes that scenario
  impossible to trigger) is testing something narrower than its name
  says. When writing or reviewing a test, ask whether the scenario in the
  name is the scenario the assertions actually exercise.
- **A test that "passes" with no real assertion isn't verification of
  anything beyond "didn't throw."** If a test's body is a sequence of
  actions followed by a screenshot or a `sleep()`, with no `expect()`
  actually checking the state that mattered, later tests appearing to
  pass tells you nothing about whether the specific bug it was meant to
  catch is present.

## Electron-specific patterns worth a dedicated check

- `isDev()`/similar helpers should gate on a platform-verified signal
  (`app.isPackaged`) — not a CLI flag or environment variable alone, which
  a packaged production binary's user could still pass.
- Any CI-only or test-only opt-in flag (a debug port, a "skip this check"
  flag) needs to be gated on _both_ the flag _and_ an unpackaged/non-production
  state together — gating on the flag alone means anyone launching the
  packaged binary with that flag gets the same bypass.
- A platform API reporting "security feature available" can be lying by
  omission: `safeStorage.isEncryptionAvailable()` can report `true` on
  Linux while the actual backend in use is a non-encrypting fallback.
  Treat "available but backed by a known-insecure fallback" the same as
  "unavailable," not as success.
- Electron-builder (or similar) "publish never"/"don't auto-publish" flags
  need to be set in _both_ the invocation and the manifest — some tools
  still auto-publish on CI whenever publish credentials are present in
  the environment, regardless of a one-off invocation flag.
- A packaging target's underlying tool can hardcode a dependency on a
  specific external artifact version that the upstream host has since
  removed (a runtime, an SDK, a base image) — a Flatpak target defaulting
  to a `runtime`/`sdk` version that Flathub no longer serves is a concrete
  example. When a packaging target that "should just work" fails with
  something like "no remote refs found," check whether the tool's
  hardcoded default version still exists upstream before assuming a local
  environment/config problem.
- A CI gate that blocks on 100% of pre-existing lint/typecheck debt trains
  everyone to ignore it — every future PR fails regardless of what it
  touches. Scope a new blocking gate to what's currently clean, and track
  the rest as a separate, explicitly non-blocking remediation item.

## Desktop tool UI modernization pitfalls

- **Professional inspection tools are not landing pages.** Optimize for
  unambiguous work: selected object, current value, history, and primary
  actions should stay in one working surface when the user's task depends
  on comparing them. Extra whitespace above the active object is waste in
  a dense debugger-style app.
- **Large structured payloads are normal data, not edge cases.** Test UI
  with realistic JSON/XML/text payloads, not short demo strings. Current
  values and history rows need readable formatting controls, syntax
  highlighting where appropriate, copy actions, and scroll/wrap containment
  that survives resizing.
- **Directionality must be visually explicit.** Received vs. published,
  input vs. output, retained vs. live, and local draft vs. broker state
  should not be distinguishable only by reading small text labels.
- **Removing a UI action means removing the whole surface area.** Delete
  the visible button, keyboard shortcuts, tests/scenarios, dead components,
  and any privileged IPC/preload methods that existed only for that action.
  Conversely, when the owner says a related action should remain (for
  example non-recursive retained-message clearing), verify that specific
  path still works.
- **Visual verification needs the real workflow.** For protocol/debugging
  apps, launch the real app, connect to a real local service when
  available, feed live data, wait long enough to see history accumulate,
  exercise dialogs and advanced options, and resize the window before
  calling a UI redesign verified.

## Process lessons

- **A hypothesized root cause — yours, the user's, or another AI
  reviewer's — is a hypothesis, not ground truth, until it's traced with
  real evidence.** When investigating a reported bug, prefer adding
  temporary, removable instrumentation (timestamped logs on both sides of
  an async/IPC boundary, a deliberately-broken dependency to reproduce a
  failure mode) over accepting or implementing a plausible-sounding
  explanation on the strength of its plausibility alone. If the evidence
  contradicts the hypothesis, say so directly and show the trace — don't
  quietly implement the suggested fix anyway to avoid a disagreement, and
  don't dismiss it without offering the evidence.
- **Before implementing a fix for a suspected regression, confirm it
  actually reproduces against the pre-fix code**, and after writing a
  regression test, confirm that same test genuinely fails on the pre-fix
  version and passes on the fix — a test that passes either way isn't
  proving anything.
- **Check existing living documentation (an architecture doc, a
  packaging doc, a decisions log) before implementing something that
  might expand scope beyond a documented decision** — a request that
  conflicts with a previously-recorded deliberate choice (e.g., "installers
  are explicitly out of scope") is worth surfacing before building it, not
  after.
- **When several genuinely separate fixes end up tangled in the same
  file's uncommitted diff, they can still be split into clean, separate
  commits**: temporarily edit the working file back to the _other_ fix's
  state, stage just the target fix, then restore the other fix's change
  in the working tree (still uncommitted). The same technique applies to
  a shared lockfile: temporarily restore a dependency you're removing
  in a _later_ commit, reinstall to regenerate a lockfile diff scoped to
  just the current commit's change, commit that, then re-remove and
  reinstall again to get back to the full target state for the next
  commit. Verify a staged-only subset is self-consistent before
  committing it (stash just the unstaged remainder, run the build/tests,
  then restore the stash) rather than trusting that "the full working
  tree builds" implies a smaller staged slice does too.
- **An explanation that sounds like "environment flakiness" deserves a
  literal check before it's accepted as the final answer** — actual load
  average (`uptime`), actual display server state (`echo $DISPLAY`,
  `xdpyinfo`), actual tool versions and presence (`node -v`, `command -v`)
  rather than inferring from indirect signals (e.g., "no Xvfb binary
  installed" does not mean "no display available"). More than one
  investigation in this project's history took a wrong turn by accepting
  a plausible environmental excuse instead of checking the actual
  environment state first.
- **Owners of a legacy-modernization effort often want a leaner result
  than an agent's default risk-averse instinct** — explicit instructions
  to drop a slow-moving or unofficial dependency, or to remove tooling
  that adds ongoing maintenance surface, tend to mean exactly what they
  say; don't quietly keep something "just in case" against explicit
  direction to cut it, but also don't silently expand scope beyond what
  was asked without checking first.
- **When multiple workers (human or AI) touch the same codebase in
  parallel**, enumerate the small set of files that need exactly one
  owner per work session — package manifests, lockfiles, IPC/API
  contracts, persisted-data schemas — and keep those serial even when
  everything else parallelizes; conflicts on this project recurred
  specifically whenever that discipline slipped.

## Quick self-check before reporting anything as "done"

- Did I grep the whole repo for the thing I just claimed to remove, not
  just the config file I edited?
- Did I look at the actual built/packaged output, not just the source and
  the build log's exit code?
- Does my regression test actually fail against the pre-fix code? Did I
  check, or just assume?
- Is there an async/scheduled-callback pattern here that could get
  permanently stuck if its callback simply never fires once? Does
  something guarantee it resolves either way?
- Am I about to state something is "verified" when part of it (launch,
  not just build; run, not just configure) actually wasn't exercised?
  Say which part explicitly.
- If an explanation for a failure sounds like "the environment is just
  being flaky," have I actually checked the environment's real state, or
  am I inferring it?
