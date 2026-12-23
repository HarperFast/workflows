// For test/dry-run.sh: the default config minus the plugins that need publish credentials, for a
// local dry run of commit analysis and release notes.
const config = require('./release.config.cjs');
const name = (plugin) => (Array.isArray(plugin) ? plugin[0] : plugin);
const keep = new Set(['@semantic-release/commit-analyzer', '@semantic-release/release-notes-generator']);

module.exports = { ...config, plugins: config.plugins.filter((plugin) => keep.has(name(plugin))) };
