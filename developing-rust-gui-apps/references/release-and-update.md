# Release and Update

Read this file before you change packages, code signing, the updater, or the release workflow. Read it before each release.

## Contents
- Pipeline
- Self-update design
- Platform packages
- Release procedure
- Checks before publish
- Failures seen before

## Pipeline

- The repository rules and the owner decide how the release commit (version and changelog) reaches the release branch.
- Example: a tag starts a matrix build on three operating systems. The workflow makes a draft release. It attaches the artifacts, `SHA256SUMS`, an SBOM, and the license notices. An app with a self-updater also gets the signed update manifest.
- Pin actions by commit hash. Install tools with `--locked`.
- If the app has a self-updater, build the update manifest only from the artifacts of the same run.

## Self-update design

This section applies only to an app with a self-updater.

- Sign the full update manifest (version, target, size, hash, URL), not only the artifact. Reject a bad signature, hash, size, or target, and a version that is not newer.
- The manifest signature authenticates update data. It does not replace platform signing.
- Verify the signature before you use any manifest field. Verify the artifact hash before you extract it. Extract with path checks, because a signed archive can still hold unsafe paths.
- Use version-specific asset URLs. Resolve a "latest" redirect once. Fetch the manifest and its signature from the same resolved release. Right after a publish, two requests can go to two different releases.
- Validate the download destination (scheme and host policy) before you use it.
- Apply a staged update at start, before the first window. Mark the new build healthy after its first window. If a build starts but never marks itself healthy, roll back at the next start.
- The in-process updater cannot recover a build that does not reach `main()` (loader failure, crash before the first line). If you need that recovery, use an independent launcher or the platform updater.
- A restored build can meet settings that the new build already migrated. Keep settings compatible one version back, or migrate with a backup. Test that the restored build reads the settings or recovers the backup.
- Do not add a fallback that starts the old build as a trial of the new version. It can block that release for good.
- Give package-managed, development, and read-only installs a route that fits their install type. Do not self-update them in place.
- Log each failed rename as a failure.
- Decide the key rotation path before the first signed release. A rotation needs a bridge release. The old key signs it, and it contains the new key. The pipeline must verify with the old key while it builds the bridge. Test the old-to-new trust transition.
- In normal tests, turn off the update check and every write to the update folder. A dedicated updater test uses isolated settings, install, and staging folders.
- Test interrupted swaps, restart into the previous build, and an update from the oldest supported install.

## Platform packages

Choose the signing policy for each distribution channel. If a channel requires signing, fail the release when signing or its check fails. Do not skip signing because a secret is missing.

- **Windows:** sign with an Authenticode certificate for public distribution. SmartScreen uses reputation and policy. A user override ("Run anyway") may be unavailable. A self-signed certificate does not help.
- **macOS:** for direct distribution, sign with a Developer ID certificate, notarize, and check with Gatekeeper (`spctl`). Notarize and staple the outer container that users download: a DMG or a flat installer package. `stapler` cannot attach a ticket to a ZIP. Submit the ZIP. After Apple accepts it, staple each supported item inside it, then rebuild the ZIP. Apple can staple apps and other bundles, DMGs, and flat installer packages. It cannot staple a standalone executable. Check the final artifact that users download. Unsigned distribution and a user override (`xattr -dr com.apple.quarantine`) are channel decisions. Document them for that channel. An update swap that renames the bundle keeps a backup.
- **Linux AppImage:** `appimagetool` refuses an `AppRun` file that others cannot run. One packager downloaded it with mode 0764. In that workflow, download it first and set mode 0755.
- **Windows build:** vendored OpenSSL needs Strawberry Perl, NASM, and the C++ build tools.

## Release procedure

This is an example of a tag-driven flow with pull requests. The tag is `v` plus the crate version. The repository rules and the owner authorization govern each step. Sequence: version PR, merge, tag, build, verify, notes, publish.

1. Merge the pull requests that you want in the release before the version PR.
2. Open the version pull request. Change the one workspace version and let Cargo refresh `Cargo.lock`. Update the docs that show the version. Add the dated changelog section.
3. After CI passes, merge it.
4. Tag `vX.Y.Z` on the merge commit.
5. Wait for the release workflow to build.
6. Run the checks below on the draft release.
7. Replace the generated release notes with the changelog section of the version. The workflow makes notes from the pull request list. The paste is a manual step.
8. Publish. If the app has a self-updater, check that the "latest" link gives the new manifest. Then check that the distributed previous binary finds the new release through the production feed, installs it, and restarts.

The owner decides who deletes releases and tags.

## Checks before publish

- Every artifact matches `SHA256SUMS`.
- If the app has a self-updater, check that the manifest signature is valid for every target. Change one byte of a copy and check that the verifier rejects it.
- Install or start the artifact on each platform that you can reach. Record the platforms that only the owner can check.
- If the app has a self-updater, test the update and restart before publish:
  - If the previous release can select a test feed that meets its trust policy, point it at a staging feed.
  - If the previous build uses a fixed feed, build a test binary or harness from the previous revision. Point it at a fixture feed.
  - In both cases, the feed must serve the exact artifact from the draft release for the target under test, not synthetic bytes. After the restart, check that the candidate version runs and reaches its health check.
- On GitHub Releases, a draft does not count as the latest release. The production feed cannot serve the candidate before publish.

## Failures seen before

| Symptom | Cause | Rule |
|---|---|---|
| "Signature not valid" right after a publish | Manifest and signature came from two releases | Resolve the redirect once |
| AppImage build fails | The packager downloaded `AppRun` with mode 0764 (commit 0544778) | Set mode 0755 before the packager runs |
| First tag missed dependency updates | The team cut the tag before the bot pull requests merged | Merge first, then tag |
| Windows update path flashes a console | Console child process without `CREATE_NO_WINDOW` | Set the flag on every console child process |
