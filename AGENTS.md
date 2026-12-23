# Agent instructions

Reusable GitHub Actions workflows that other HarperFast repositories call. See `README.md` for usage.

- Callers pin these workflows by commit SHA, and tags version them. A change to an input, a default, or caller setup is a major version.
- Pin every action by full commit SHA with the version in a comment.
- Grant each job only the permissions it needs. Pass inputs to `run:` steps through `env:`, never with `${{ }}` inside the script.
- `npm-release.yaml` loads its toolchain and default config from `release/` at its own commit (`job.workflow_sha`). Change `release/package.json` with `npm install` so `release/package-lock.json` stays in sync.
- Before committing, run `actionlint`, `zizmor .github/workflows`, and `node test/release-config.mjs` (after `npm ci` in `release/`). Use `test/dry-run.sh` against a clone to check release behavior.
