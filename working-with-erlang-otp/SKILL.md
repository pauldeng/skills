---
name: working-with-erlang-otp
description: Guides work on any Erlang/OTP codebase - discovering and running the project's real verification gates (rebar3 profiles, dialyzer, formatter, spellcheck), avoiding Erlang-specific traps (vacuous assertions, spec/implementation drift, extra_src_dirs recursion, deprecated catch, empty-string getenv, map-backed sets), writing honest EUnit and Common Test suites, and safely driving external test dependencies. Use when reading, writing, testing, reviewing, refactoring or fixing anything involving Erlang, OTP, rebar3, gen_server, dialyzer, Common Test, EUnit, or .erl/.hrl/rebar.config files.
version: 2.2.0
updated: 2026-07-29
license: same as host project
---

# Working with Erlang/OTP

Provider-neutral and project-neutral. Nothing here depends on a particular agent
runtime, and nothing here is specific to one codebase — every rule should transfer
to any Erlang/OTP project. Unknown frontmatter keys are ignored by spec-compliant
skill loaders and the body is plain Markdown, so this file is equally usable from
a `SKILL.md` loader, from an `AGENTS.md` reference, or read directly.

Project-specific facts — module names, ports, credentials, known bugs, the exact
gate invocations for one repository — belong in that project's `AGENTS.md`, not
here. §7 defines the boundary.

**Read [The Ledger](#the-ledger) before starting work, and add to it when you
learn something.** Most rules in §1–§6 are generalisations of entries in it; a few
fill known gaps in Erlang/rebar3 practice that simply have not bitten anyone here
yet. Both kinds belong, but only incidents get ledger rows.

---

## 1. The one rule that prevents most failures

> Before you say something works, run the project's own gates, verbatim,
> including the profile.

Most wasted cycles come from running *something similar* to the gate rather than
the gate itself.

**Discover the gates, do not guess them.** Read the CI definitions — usually only
a few short files — rather than grepping for tool names, so comments and prose
cannot masquerade as commands:

```sh
ls .github/workflows/*.yml .github/workflows/*.yaml 2>/dev/null
```

If a YAML parser happens to be installed it can list the gate commands directly.
Check first: `yaml` is PyYAML, a third-party package, not part of the standard
library, so this is a convenience and not the instruction. With no parser
available, read the files.

```sh
python3 -c "import yaml" 2>/dev/null && python3 -c "
import yaml, glob
files = glob.glob('.github/workflows/*.yml') + glob.glob('.github/workflows/*.yaml')
for f in sorted(files):
    d = yaml.safe_load(open(f)) or {}
    for job, jv in (d.get('jobs') or {}).items():
        for s in (jv.get('steps') or []):
            if 'run' in s:
                for line in s['run'].strip().splitlines():
                    line = line.strip()
                    if line and not line.startswith('#'):
                        print(f'{job}: {line}')
" || echo 'no YAML parser available - read the workflow files directly'
```

Also check `Makefile`, `.gitlab-ci.yml`, `rebar.config` aliases and any `scripts/`
directory. Then run each gate exactly as written. In particular:

| looks equivalent | is not equivalent |
| --- | --- |
| `rebar3 dialyzer` | `rebar3 as test dialyzer` — the test profile also analyses test suites, so it sees warnings the default profile cannot |
| `rebar3 ct` | `rebar3 ct --dir …` / `--suite …` — different discovery, different results |
| "it compiles" | the formatter gate: run it, then `git status --porcelain` must be empty |
| "the tests pass" | the linters also pass: formatter, spellcheck, dialyzer, version checks |

**Record each gate's trigger, not just its command.** Gates do not all run on
every push. One that fires only on a pushed tag, on a schedule, or on a label
will not appear on your pull request, so enumerating commands without their
triggers produces an incomplete list. Release-time gates deserve particular care:
a version-consistency check that runs on tag push fails *after* the tag is
already public, which is expensive to undo.

**A gate you have not executed is not a gate you have passed.** Say "I did not run
X" rather than implying coverage you do not have.

---

## 2. Erlang and OTP traps

Each entry is *symptom → cause → rule*.

### Assertions that assert nothing

```erlang
nomatch =/= binary:match(Info, <<"ready">>),   %% WRONG: result discarded
```

The compiler says `Warning: use of operator '=/=' has no effect`. The comparison
is computed and thrown away, so the "test" cannot fail.

**Rule:** an Erlang assertion must *bind or match*. Write
`true = binary:match(...) =/= nomatch`, or use `?assert/1`. Treat "has no effect"
warnings as failing tests, not noise.

### Guards that can never fire

```erlang
[] = [P || P <- Pids, not is_pid(P)],   %% Pids is already specced [pid()]
```

Dialyzer: `Guard test not(is_pid(P::pid())) can never succeed`.

**Rule:** if a spec already guarantees the property, the check is dead code.
Assert something that can actually fail (liveness, count, distinctness).

### Specs narrower or wider than the code

Two directions, both common:

- **Code accepts more than the spec.** A function grows an `is_binary/1` clause
  while its input type still omits `binary()`. It works at runtime; dialyzer
  rejects every caller who uses the new form.
- **Runtime accepts more than the spec.** `gen_server:call/2` accepts a registered
  atom, but if a wrapper's spec says `pid()`, passing an atom breaks the contract
  even though it runs fine.

**Rule:** when you add a clause, widen the type in the same change. When you call
something, satisfy its *spec*, not merely its implementation. If a spec is wrong,
fix it deliberately and separately rather than quietly working around it.

### Relaxing an error guard can cause a hang, not a crash

A guard such as `f([]) -> error(badarg)` looks safe to soften into "return the
empty result". But if completion is driven by *incoming data* — a reply-matching
loop, a queue drained by socket events — then a request expecting zero responses
is never completed, and a caller with an `infinity` timeout blocks forever. That
is worse than the crash it replaced.

**Rule:** before relaxing an error guard, trace the whole completion path. If "no
work" cannot complete, short-circuit it *before* it enters the queue or state
machine, at every public entry point — and check whether sibling APIs need the
same treatment.

### Auto-imported BIF name clashes

Defining a local `node/0`, `length/1`, `size/1` and friends gives
`ambiguous call of overridden pre Erlang/OTP R14 auto-imported BIF`.

**Rule:** avoid BIF names for helpers, or declare
`-compile({no_auto_import, [node/0]})`.

### Deprecated `catch` operator

`case catch f() of …` warns on modern OTP and is slated to become an error.

**Rule:** use `try f() of … catch _:_ -> … end`. Check
`git log --oneline | grep -iE 'deprecated|deprecation'` — if the project already
migrated once, do not reintroduce it.

### `os:getenv/1` returns `""`, not `false`, for an empty variable

CI systems commonly export unset secrets as the empty string, so
`list_to_integer(os:getenv("PORT"))` crashes with `badarg` instead of falling back
to a default. This fails only in CI, never locally.

**Rule:** treat empty as unset in one shared helper, not at each call site:

```erlang
getenv(Name, Default) ->
    case os:getenv(Name) of
        false -> Default;
        ""    -> Default;
        Value -> Value
    end.
```

### `sets:set()` is map-backed since OTP 24

A version-2 set inspects as `#{element => []}`, which reads like a map of empty
lists. Code that assumes a list breaks, and a test that pattern-matches one
against a list fails confusingly.

**Rule:** use `sets:is_set/1` and `sets:to_list/1`; never pattern-match a set's
internals. More generally, when a library documents how it maps external data to
Erlang terms, read that table before asserting on shapes — do not infer them from
one observed value.

### Other reliable footguns

- **String/binary confusion** at boundaries: `binary_to_list/1`,
  `iolist_to_binary/1` and `unicode:characters_to_binary/1` are not
  interchangeable.
- **`length/1` is O(n)** and shows up in hot paths — see the Efficiency Guide.
- **Records are compile-time.** Changing a record requires recompiling every
  module that includes the `.hrl`; stale beams produce impossible-looking
  mismatches. When behaviour defies the source, clean *through the build tool* —
  `rebar3 clean`, `rebar3 as <profile> clean`, or whatever the project documents —
  and rebuild. Removing the build directory by hand is a last resort: it is a
  destructive command outside the tool's control, one mistyped path from doing
  real damage, so treat it as §5 treats any destructive command and get explicit
  intent first.
- **Atoms are not garbage collected.** Never `list_to_atom/1` on external input.

---

## 3. rebar3 traps

### Test discovery and `extra_src_dirs` have different recursion rules

Official rebar3 Common Test discovery does **not** recursively compile nested
test modules by default. If a project runs suites from nested test directories,
look for the project-specific mechanism that makes them visible: explicit
`--dir` entries, `extra_src_dirs`, `{recursive, true}`, or generated specs. Do
not assume bare `rebar3 ct` sees the same suites as CI.

`extra_src_dirs`, however, can recurse depending on how it is configured. Never
list a directory and its child when the parent is already recursive.

```erlang
%% WRONG: compiles everything under sub/ twice
{extra_src_dirs, ["test/group", "test/group/sub"]}
```

Symptom, visible only in the profile that defines the dirs:

```
===> Duplicates of module some_SUITE: .../test/group/some_SUITE.beam
                                      .../test/group/sub/some_SUITE.beam
```

Dialyzer then fails on the duplicate even though only one source file exists.

**Rule:** know which mechanism is doing discovery. For recursive
`extra_src_dirs`, list only top-level directories. Verify duplicate compiled
modules with:

```sh
find _build/test -name '*.beam' -printf '%f\n' | sort | uniq -d
```

### Dependencies live in two places

`rebar.config` decides what is *fetched and compiled*; the `applications` list in
`<app>.app.src` decides what is *started*. Adding a dependency to only the first
gives a clean build and `undef` at runtime.

```erlang
%% rebar.config — pin to a tag or commit, not a branch
{deps, [
    {mylib, {git, "https://github.com/user/mylib.git", {tag, "1.2.3"}}},
    {other, {git, "https://github.com/user/other.git", {ref, "aef728c"}}},
    %% a library inside a monorepo subdirectory (rebar3 >= 3.14)
    {sub,   {git_subdir, "https://github.com/user/mono.git", {tag, "1.0"}, "apps/sub"}}
]}.
```

- **The dep name must match the application name** in the dependency's
  `.app.src`, or rebar3 will fetch it and then fail to find it.
- **Commit `rebar.lock`.** It pins the resolved commit, which is the only reason a
  `{branch, …}` dep is reproducible for anyone else — and `rebar3 upgrade` moves
  it. Prefer `{tag, …}` or `{ref, …}` so the intent is in the config, not just the
  lock.
- **Git dependencies cannot be published to Hex**, which requires every dep to be
  a Hex package. If publishing is a goal, a git dep is a decision, not a detail.
- **A new dependency enters the dialyzer PLT**, so expect a rebuild and possibly
  warnings originating in someone else's specs.
- Use an SSH URL (`git@github.com:user/repo.git`) for private repositories.

### Profiles change what is analysed

`rebar3 as test dialyzer` pulls test suites into the PLT and routinely finds
warnings `rebar3 dialyzer` cannot see. The same applies to `as check`, `as prod`
and any project-defined profile.

**Rule:** run the profile CI runs. Do not replace `ct --dir`, `ct --suite`, test
specs, or profile-specific source dirs with bare `rebar3 ct`; they are different
suite sets.

### The formatter is a gate, not a suggestion

A common CI shape is: run the formatter, then fail if `git status` is dirty. Two
consequences. The formatter's output **must be committed**. And running the check
on a dirty tree reports your own uncommitted edits, which looks like a gate
failure but is not — commit first, then re-check.

### Tool-start failures are not gate results

`rebar3` may fail before reaching the project at all: an unwritable cache (`HOME`
unset, so it resolves to `/.cache/rebar3`), a read-only home, a broken Hex cache,
no network for plugins. That is neither a pass nor a repository failure.

**Rule:** separate "the tool could not start" from "the gate failed". If the gate
did not run, say so and include the error. Ensure a writable `HOME` when running
in containers or sandboxes.

---

## 4. Writing tests that are worth having

### EUnit vs Common Test

Prefer **EUnit** for pure logic: no server, no fixtures, fast, and it runs
anywhere. Prefer **Common Test** for per-case setup/teardown or a real external
dependency. A fix that *can* be covered by EUnit should be — that keeps the
regression protection portable to branches and forks that lack the CT harness.

### Capability gates, not silent failure

To skip cleanly when a dependency lacks a feature, gate the whole suite from
`init_per_suite`:

```erlang
init_per_suite(Config) ->
    case supports_feature(Config) of
        true  -> Config;
        false -> {skip, "feature X is not available on this target"}
    end.
```

Probe with the cheapest **side-effect-free** call that distinguishes "absent" from
"present but misused" — often invoking an operation with no arguments, where a
present implementation answers with an argument error and an absent one answers
"unknown". Never let the probe write anything.

### Three anti-patterns that make a suite lie

| anti-pattern | why it lies |
| --- | --- |
| treating *any* error reply as "unsupported" and skipping | swallows argument errors, permission errors and your own encoding bugs as "unsupported" |
| skipping unless the environment is already perfect | the precondition never arrives, so the case never runs; create the precondition instead of waiting for it |
| substituting an easier assertion for an unsupported feature | reads green while covering nothing; a visible skip is more honest |

Distinguish error classes deliberately — "unknown operation", "bad option" and
"refused in this deployment mode" are different facts — and make anything
unrecognised **fail**.

### Suites must be idempotent

A suite that mutates external state and does not restore it passes once and fails
on the second run. It will pass locally against a freshly created fixture while
failing in CI, or vice versa.

**Rule:** whatever a case changes, `end_per_testcase` puts back. Then prove it by
running the suite **twice in a row** against the same instance.

### `end_per_testcase` failures are nearly invisible

Common Test reports `end_per_testcase FAILED` but still counts the case as
**passed**. A per-case log parser therefore reports "0 failures" while teardown is
broken.

**Rule:** trust the run summary line, and grep the logs:

```sh
grep -rc 'end_per_testcase FAILED' <ct_logs>
```

### Record omissions visibly

When porting or partially implementing, never drop cases silently. A named case
returning `{skip, "<specific reason>"}` is countable and greppable; an absent case
is invisible. If a suite covers 3 of 30 intended cases, that must be discoverable
without reading the original.

### Do not force a failing test green

A failing test may be reporting a real defect. Fix the code, or leave it red with
a comment saying why — do not weaken the assertion. If a permanently red gate is
unacceptable, quarantine it *self-retiringly*: skip only while the defect
reproduces, and fail loudly the moment it is fixed, so the quarantine cannot
outlive the bug.

---

## 5. Driving external test dependencies safely

Applies to any dependency you did not create: a managed cloud service, a shared
development instance, a colleague's machine, a container someone else owns.

- **Never run destructive commands against a target you do not own.** Drops,
  truncations, flushes, bulk deletes. Read state first; ask if unsure. A read-only
  probe is nearly always enough to answer the question you actually have.
- **Gate destructive helpers centrally**, so the rule cannot be forgotten at a
  call site:

  ```erlang
  reset_or_skip(Config) ->
      case getenv("SHARED_ENDPOINT", false) of
          false -> do_reset(Config), Config;
          _     -> {skip, "never reset a shared endpoint"}
      end.
  ```

- **Clean up by unique prefix, one item at a time.** Namespace everything a case
  creates with a per-case prefix, then delete what a scan for that prefix finds:
  that removes exactly your own data and nothing else. Do not rely on each suite
  declaring what it created — suites forget, and the leak is silent.
- **Sharded targets constrain multi-item operations.** If the store partitions
  data, an operation spanning partitions may be rejected outright — including your
  own bulk cleanup, which then fails silently and leaves data behind. Apply the
  target's co-location mechanism consistently: a half-migrated suite passes
  against a single node and fails against a cluster.
- **Error strings are version-specific.** Wording, capitalisation and punctuation
  change between releases, so a match tuned to the newest version turns intended
  skips into hard failures on older ones. Match case-insensitively on the most
  stable substring, and verify against every version in the support matrix.
- **Distinguish "unreachable" from "broken."** A plain TCP connect proves
  routability without exercising TLS or authentication, so a certificate or
  credential failure still surfaces as a real failure rather than being written
  off as infrastructure.
- **An optional dependency that is configured is no longer optional.** Skipping
  because it is absent is reasonable; skipping because it is configured but
  unreachable hides broken credentials, deleted instances and network regressions.

---

## 6. Reporting and reviewing

- **Reproduce before diagnosing.** A ` M` in `git status` is *modified*, not
  deleted; a "removing credentials" line in a CI log is usually routine cleanup.
  Read the actual failing step before theorising about causes.
- **Verify claims before making them.** Do not assert that a reference exists,
  that a call site is unaffected, or that a change is covered, without checking.
  Cheap checks prevent expensive corrections.
- **Do not change source in a task scoped to tests** without saying so
  prominently. An undisclosed "sensible hardening" is still an undisclosed,
  untested change of scope.
- **State the scope of verification precisely.** Claiming "green" on the strength
  of a different target, profile or commit is the failure mode that costs the most
  trust. Name what you ran, and on what.
- **Re-examine an exemption when its justification expires.** A skipped test, a
  non-blocking job or a tolerated warning was usually added for a reason; when
  that reason is fixed, the exemption silently becomes a blind spot.
- **When a reviewer is right, say so plainly and fix it.** When a reviewer's
  premise is wrong, show the evidence — after checking your own premise first.

---

## 7. Self-evolution protocol

This file is expected to change. Treat it as accumulated Erlang engineering
memory, not a static document.

**At the start of an Erlang task:** read §1 and skim [The Ledger](#the-ledger).

**Add a ledger entry when any of these happen** — these are the triggers:

1. CI fails on something a rule here would have prevented.
2. A reviewer or user points out a mistake.
3. You catch yourself saying "I did not run …" or "I assumed …".
4. You discover behaviour of Erlang, OTP, rebar3, EUnit or Common Test that
   surprised you — especially version-specific behaviour.
5. A rule here turns out to be wrong, incomplete or version-dependent.
6. An external reference goes stale (404, renamed, superseded by a new OTP
   release).

**How to add one:** append a row, newest last. Keep it *falsifiable and generic*:
a symptom someone could hit in another project, a cause, and a rule. Then:

- if it generalises further, fold the rule into §1–§6 and keep the row as
  evidence;
- if it supersedes an existing rule, edit that rule and note the change;
- bump `version` and `updated`. Minor component for a new or reworded rule, major
  for a restructure, patch for a typo or link fix.

**Keep it project-neutral.** This is the boundary that matters most:

| belongs here | belongs in the project's `AGENTS.md` |
| --- | --- |
| the transferable rule | the exact gate command for this repository |
| the shape of a bug class | the module, function or port where it happened |
| "error strings are version-specific" | which versions this project supports |
| "a configured optional dependency is not optional" | which secret enables it |

If an entry cannot be written without naming a module, path, port or credential
from one codebase, it is a project fact: put it in `AGENTS.md` and record only the
generalisation here. **A reader on an unrelated Erlang project must be able to act
on every line of this file.**

**Periodic review.** When touching this file, re-read the last ~10 rows and ask:
is any *rule* now obsolete? Did two rows reveal one root cause worth promoting
into §1? Is the file still scannable, or does it need pruning? Prefer deleting a
stale **rule** in §1–§6 over accumulating contradictions. **Never delete ledger
rows** — they are the evidence the rules rest on.

---

## The Ledger

Lessons actually learned, generalised so they transfer to any Erlang project.
Rows are append-only; dates are when the lesson was recorded.

| date | symptom | cause | rule |
| --- | --- | --- | --- |
| 2026-07-29 | CI red immediately after "all tests pass" was reported | Ran `rebar3 dialyzer`; CI runs `rebar3 as test dialyzer`, which analyses test suites and found 13 warnings the default profile cannot see | Run gates verbatim, with the profile (§1) |
| 2026-07-29 | Formatter gate failed on 35 files | The formatter check was never run locally | Formatter and spellcheck are gates, not suggestions (§1, §3) |
| 2026-07-29 | `Duplicates of module …_SUITE` failed dialyzer though only one source file exists | Recursive `extra_src_dirs` listed both a directory and its child | Know which test-discovery mechanism is active; check for duplicate beams (§3) |
| 2026-07-29 | Reported "0 failures" while suite teardown was broken | Parsed per-case results; `end_per_testcase FAILED` does not fail the case | Trust the summary line and grep for teardown failures (§4) |
| 2026-07-29 | Suites passed once, failed on the second run | External state was mutated and never restored; every local run started from a fresh fixture | Restore mutated state; prove it by running twice (§4) |
| 2026-07-29 | Restoring shared state was refused by the target | State was handed back while the case's own data still occupied it | Delete the data before handing state back (§4) |
| 2026-07-29 | A test "passed" while asserting nothing | A comparison used as a statement; only the compiler's "has no effect" warning revealed it | Assertions must bind or match (§2) |
| 2026-07-29 | Dialyzer: guard can never succeed | Re-checked a property the spec already guaranteed | Do not re-check what a spec guarantees (§2) |
| 2026-07-29 | Dialyzer: "breaks the contract" on a call that runs fine | Passed a registered atom where the spec said `pid()` | Satisfy specs, not just runtime behaviour (§2) |
| 2026-07-29 | Destroyed the contents of a shared managed instance | Put a destructive flush in an exploratory probe, without reading state or asking | Never run destructive commands on targets you do not own (§5) |
| 2026-07-29 | Dozens of stray records left on a shared instance per run; declared ones not removed either | Cleanup relied on suites declaring what they created, and used one bulk delete the sharded target rejected | Clean up by unique prefix, one item per delete (§5) |
| 2026-07-29 | Intended skips became hard failures on an older server version | Error-string match was case- and wording-specific to newer releases | Match case-insensitively on stable substrings; verify across the support matrix (§5) |
| 2026-07-29 | `list_to_integer("")` badarg in CI only | CI exported unset secrets as `""`; `os:getenv/1` returns `""`, not `false` | Treat empty as unset in one shared helper (§2) |
| 2026-07-29 | A "trivial" one-line fix would have hung callers instead of crashing | Relaxing an error guard produced a request expecting zero replies, which a data-driven reply loop never completes | Trace the completion path before relaxing a guard (§2) |
| 2026-07-29 | A ported suite read green while covering 1 of 30 intended cases | Cases dropped silently, with no stub, comment or TODO | Record omissions as named, greppable skips (§4) |
| 2026-07-29 | A suite reported passes for a feature it never exercised | An unsupported behaviour was replaced with a different, easier assertion | Prefer a visible skip to a substituted assertion (§4) |
| 2026-07-29 | Two tests never ran, on any target, ever | Gated on an already-perfect environment instead of creating the precondition | Create preconditions; do not wait for them (§4) |
| 2026-07-29 | Source changed during a test-only task, undisclosed | A "sensible hardening" was added, referenced by no test and mentioned in no summary | Do not change source in a test-scoped task without saying so (§6) |
| 2026-07-29 | Misdiagnosed a CI failure as deleted files | Read ` M` (modified) lines from a `git status` dump as deletions, and theorised instead of reproducing | Reproduce before diagnosing (§6) |
| 2026-07-29 | Claimed files referenced a document; none did | Asserted without grepping | Verify claims before making them (§6) |
| 2026-07-29 | A non-blocking CI job hid real regressions | The exemption was justified by failures that were later all fixed; the justification was never revisited | Re-examine an exemption when its justification expires (§6) |
| 2026-07-29 | Formatter and dialyzer failed before analysing the project | rebar3's cache resolved to an unwritable path because `HOME` was unset | Report tool-start failures separately from gate results (§3) |
| 2026-07-29 | A gate-discovery recipe reported commands that were only prose inside comments | Grepped workflow files for tool names instead of parsing their `run:` blocks | Parse CI definitions; do not grep them (§1) |
| 2026-07-29 | A rule recommended `rm -rf` on a build directory while another section forbade destructive commands | A rule was written without checking it against the file's own principles | Clean through the build tool; cross-check a new rule against existing ones (§2, §5) |
| 2026-07-29 | A recommended discovery script would fail wherever PyYAML is absent | Assumed an import was standard library because the authoring machine had it installed | Verify a tool exists before recommending it, and give a dependency-free fallback (§1) |
| 2026-07-29 | A rule implied `ct --dir` itself recursively compiled nested suites | Rebar3 Common Test and profile `extra_src_dirs` discovery were conflated | Keep CT discovery rules separate from source-dir compilation rules (§3) |
| 2026-07-29 | A project's documented gate list was missing a gate | Enumerated CI commands without checking each gate's trigger; the missing one runs only on a pushed tag | Record each gate's trigger, not just its command (§1) |

---

## External references

Verified reachable on 2026-07-29.

**Language and OTP**
- [Erlang/OTP documentation index](https://www.erlang.org/doc/) — start here
- [OTP Design Principles](https://www.erlang.org/doc/system/design_principles.html) — supervision, behaviours, application structure
- [Types and Function Specifications](https://www.erlang.org/doc/system/typespec.html) — how to write specs dialyzer can use
- [Expressions](https://www.erlang.org/doc/system/expressions.html) — operator and match semantics, including `catch`
- [Errors and Error Handling](https://www.erlang.org/doc/system/errors.html)
- [Efficiency Guide](https://www.erlang.org/doc/system/efficiency_guide.html) — what is actually slow
- [`gen_server` reference](https://www.erlang.org/doc/apps/stdlib/gen_server.html)
- [Logger](https://www.erlang.org/doc/apps/kernel/logger_chapter.html)

**Keeping current with OTP changes**
- [Erlang/OTP news](https://www.erlang.org/news) — release announcements
- [OTP releases on GitHub](https://github.com/erlang/otp/releases) — per-release notes, deprecations, removals
- [ERTS release notes](https://www.erlang.org/doc/apps/erts/notes.html) — runtime-level changes
- [Downloads and supported versions](https://www.erlang.org/downloads)
- [EEPs](https://www.erlang.org/eeps) — accepted and proposed language changes, useful for anticipating deprecations

**Tooling**
- [rebar3 documentation](https://rebar3.org/docs/)
- [rebar3 profiles](https://rebar3.org/docs/configuration/profiles/) — the source of most "works locally, fails in CI"
- [Dialyzer](https://www.erlang.org/doc/apps/dialyzer/dialyzer.html) — success typing; absence of warnings is not proof of correctness
- [Common Test basics](https://www.erlang.org/doc/apps/common_test/basics_chapter.html) and
  [writing test suites](https://www.erlang.org/doc/apps/common_test/write_test_chapter.html)
- [EUnit](https://www.erlang.org/doc/apps/eunit/chapter.html)

**Ecosystem**
- [Erlang Ecosystem Foundation](https://erlef.org/) — working groups, security and observability guidance

**Agent instruction formats** (for maintaining this file)
- [AGENTS.md](https://agents.md/) — cross-tool instruction file standard
- [anthropics/skills](https://github.com/anthropics/skills) — `SKILL.md` structure and authoring examples
