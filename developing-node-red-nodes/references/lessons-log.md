# Lessons Log

Append-only. One entry per verified lesson from real work. Promote to a reference or checker when a lesson recurs or has high blast radius (see SKILL.md, Evolve this skill). Package classes: queue, sidecar, serialization, kv-store, messaging, other. Status: `logged`, `promoted`, `retired`.

## Entry format

```
### YYYY-MM-DD <class> <one-line symptom>
- Root cause:
- Rule:
- Evidence: <test file, commit subject, or probe>
- Owner reference: <which reference or checker should carry it>
- Status: logged | promoted | retired
```

## Entries

### 2026-09-12 all Initial distillation from five packages
- Root cause: five packages were built and hardened with the same lessons rediscovered each time (async style, event waits, config-node ownership, editor drift, late requirements, publish mechanics).
- Rule: the references, checkers, and templates of this skill; every row in known-mistakes.md carries its origin.
- Evidence: transcripts and commit histories of the five packages (2026-05 to 2026-09); mature community packages (core MQTT, modbus, home-assistant-websocket, dashboard, opcua, postgresql, influxdb); Node-RED 5.0.7 source.
- Owner reference: all
- Status: promoted

### 2026-09-12 other Test flow node id equal to a type name breaks Catch routing
- Root cause: Node-RED treats a node property value equal to another node's id as a config-node reference; `id: "catch"` on a catch node produced `Circular config node dependency detected: catch` and the Catch node silently never fired.
- Rule: test and example flow ids never equal a node type or property value (`catch1`, `dbg1`).
- Evidence: harness probe against Node-RED 5.0.7 (`assets/test/runtime/acme-out.test.js`).
- Owner reference: testing.md, known-mistakes.md
- Status: promoted

### 2026-09-12 other Independent template and workflow review correction
- Root cause: source-text gates and passing smoke tests were treated as broader evidence; publication/connection workflows were prescribed for local/stateless tasks.
- Rule: scope workflows by task, pass compact contracts/evidence between designer and implementer, label source checks advisory, and verify templates through failure injection and real-runtime/browser execution.
- Evidence: this revision's lifecycle unit tests, real-runtime Catch/validation tests, checker fixtures, and isolated prefix-node forward evaluation. Earlier claims of comprehensive rule coverage are superseded by the stated validation limits.
- Owner reference: SKILL.md, runtime-and-lifecycle.md, testing.md, evals/scenarios.md
- Status: promoted

## Promotion checklist

- The lesson is generalisable beyond one library or repository.
- The rule is one sentence an agent can act on; the "why" fits in a clause.
- A checker can detect it mechanically (extend `scripts/check-*.mjs`) or a template can prevent it (update `assets/`).
- The owning reference gained at most one or two lines; nothing was duplicated across references.
- `node scripts/validate-skill.mjs` passes.
