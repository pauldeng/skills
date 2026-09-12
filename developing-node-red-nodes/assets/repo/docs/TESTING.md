# Testing

| Tier                                 | Location                                               | Proves                                | Needs                    | Command                           |
| ------------------------------------ | ------------------------------------------------------ | ------------------------------------- | ------------------------ | --------------------------------- |
| unit                                 | `test/unit`                                            | pure `lib/` logic                     | nothing                  | `npm run test:unit`               |
| contracts                            | `scripts/check-*.mjs`, `test/package-contract.test.js` | package, editor, async style, tarball | nothing                  | `npm run check`, `npm test`       |
| runtime                              | `test/runtime`                                         | node behaviour through real Node-RED  | `node-red` devDependency | `npm run test:runtime`            |
| integration (add for a real adapter) | project-defined                                        | actual supported service behavior     | real service             | wire the command when implemented |
| e2e                                  | `test/e2e`                                             | editor dialogs in both themes         | Chromium                 | `npm run test:e2e`                |

- Focused run: `node --test path/to/file.test.js`. Serialize tiers that spawn processes (`--test-concurrency=1`).
- Register comms waiters before the action; never sleep for completion.
- Secrets for optional cloud tiers come from environment variables only; the tier self-skips without them.
- Audit policy: `npm audit --omit=dev` must be zero. Development-only advisories accepted with a reason:

| Advisory | Package | Reason | Reviewed |
| -------- | ------- | ------ | -------- |
