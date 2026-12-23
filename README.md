# HarperFast workflows

Reusable GitHub Actions workflows for HarperFast repositories.

| Workflow | Does |
|---|---|
| [`plugin-ci.yaml`](.github/workflows/plugin-ci.yaml) | Lint, unit tests and Harper integration tests across Node.js versions |
| [`npm-release.yaml`](.github/workflows/npm-release.yaml) | Releases to npm with semantic-release, npm trusted publishing (OIDC) and provenance |

## Versioning

Tags (`v1.0.0`) version the workflows in this repository. Pin callers to a commit SHA with the version in a comment, so Renovate can bump them:

```yaml
uses: HarperFast/workflows/.github/workflows/npm-release.yaml@<sha> # v1.0.0
```

A major version changes an input, a default, or what a caller must set up.

## Plugin setup

Add two workflows to the plugin repository.

`.github/workflows/ci.yaml`:

```yaml
name: CI

on:
  pull_request:

permissions: {}

jobs:
  ci:
    uses: HarperFast/workflows/.github/workflows/plugin-ci.yaml@<sha> # v1.0.0
    permissions:
      contents: read
```

`.github/workflows/release.yaml`:

```yaml
name: Release

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions: {}

jobs:
  ci:
    uses: HarperFast/workflows/.github/workflows/plugin-ci.yaml@<sha> # v1.0.0
    permissions:
      contents: read

  release:
    needs: ci
    uses: HarperFast/workflows/.github/workflows/npm-release.yaml@<sha> # v1.0.0
    permissions:
      contents: write # version commit, tag and GitHub release
      issues: write # release comments on issues
      pull-requests: write # release comments on pull requests
      id-token: write # npm trusted publishing and provenance
```

The release workflow's file name matters. npm checks the trusted publisher against the calling workflow (`release.yaml` here), not the reusable one.

### Repository

- Squash merge only, with the PR title as the commit title. semantic-release reads the squashed commit, so lint PR titles as conventional commits.
- A `Release` environment, limited to `main`.
- `main` must accept pushes from `GITHUB_TOKEN`: semantic-release commits the new version to `package.json` and `package-lock.json`.
- No `.releaserc*` or `release.config.*` file, and no `release` key in `package.json`, unless the package needs its own config. Without one, [`release/release.config.cjs`](release/release.config.cjs) applies.
- No `semantic-release` devDependencies. The release job installs its own pinned toolchain from [`release/package.json`](release/package.json).

### npm

1. The package must already exist on npm. For a new name, publish once by hand with `npm publish --access public`.
2. On npmjs.com, open the package's Settings > Trusted publisher. Choose GitHub Actions and set organization `HarperFast`, the repository, workflow `release.yaml` and environment `Release`.
3. Under Publishing access, choose "Require two-factor authentication and disallow tokens".
4. `repository.url` in `package.json` must point at `https://github.com/HarperFast/<repo>`.

## Inputs

### `plugin-ci.yaml`

| Input | Default | Description |
|---|---|---|
| `working-directory` | `.` | Directory holding `package.json` |
| `node-versions` | `[22, 24, 26]` | JSON array of Node.js versions for the checks matrix |
| `scripts` | `lint format:check test` | npm scripts for the checks job. Missing scripts are skipped. |
| `integration-test-script` | `test:integration` | npm script for the integration job. Empty skips the job. |
| `integration-setup-scripts` | `build install:fixtures` | npm scripts to run first. Missing scripts are skipped. |
| `integration-node-versions` | `node-versions` | JSON array of Node.js versions for the integration matrix |
| `integration-timeout-minutes` | `15` | Timeout for the integration test step |
| `integration-env` | | Extra environment variables, one `KEY=VALUE` per line |
| `playwright` | `false` | Install Playwright's Chromium first |
| `failure-artifacts` | `/tmp/harper-test-logs` | Paths to upload when integration tests fail, one per line |

The integration job sets `HARPER_INTEGRATION_TEST_LOG_DIR=/tmp/harper-test-logs` for `@harperfast/integration-testing`.

### `npm-release.yaml`

| Input | Default | Description |
|---|---|---|
| `working-directory` | `.` | Directory holding `package.json` |
| `node-version` | `24` | Node.js version for the release job |
| `build-script` | | npm script to run before releasing. A `prepublishOnly` script runs on publish either way. |
| `environment` | `Release` | GitHub environment. Must match the npm trusted publisher. |
| `release-branch` | `main` | Branch to release from. Runs on other refs skip the job. |

Dependencies install with `--ignore-scripts`, because every step in the job can request an npm publish token.

## Development

- `.github/workflows/ci.yaml` lints the workflows with actionlint and zizmor, checks that the default release config loads and renders release notes, and runs `plugin-ci.yaml` against [`test/fixture-plugin`](test/fixture-plugin).
- `test/dry-run.sh <path-to-clone> [commit-message]` dry-runs the release toolchain and default config against a local clone. It prints the next version and release notes, and publishes nothing. Use a repository you can push to: semantic-release checks with `git push --dry-run`.
