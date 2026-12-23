// Checks release/release.config.cjs against the pinned toolchain in
// release/node_modules: every plugin and preset loads, a feat commit is a
// minor release, and the release notes render it. A preset the installed
// notes writer can't render fails here instead of in a release.
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';

const require = createRequire(new URL('../release/release.config.cjs', import.meta.url));
const config = require('./release.config.cjs');
const entries = config.plugins.map((plugin) => (Array.isArray(plugin) ? plugin : [plugin, {}]));
const options = (name) => entries.find(([entry]) => entry === name)[1];

assert.deepEqual(config.branches, ['main']);
for (const [name, pluginOptions] of entries) {
	await import(require.resolve(name));
	if (pluginOptions.preset) await import(require.resolve(`conventional-changelog-${pluginOptions.preset}`));
	console.log(`ok load ${name}`);
}

const { analyzeCommits } = await import(require.resolve('@semantic-release/commit-analyzer'));
const { generateNotes } = await import(require.resolve('@semantic-release/release-notes-generator'));
const subject = 'release notes render check';
const context = {
	cwd: process.cwd(),
	env: process.env,
	logger: { log() {}, success() {}, warn: console.warn, error: console.error },
	options: { repositoryUrl: 'https://github.com/HarperFast/workflows.git' },
	lastRelease: { gitTag: 'v1.0.0', version: '1.0.0' },
	nextRelease: { gitTag: 'v1.1.0', version: '1.1.0' },
	commits: [{ hash: 'a'.repeat(40), message: `feat: ${subject}` }],
};

assert.equal(await analyzeCommits(options('@semantic-release/commit-analyzer'), context), 'minor');
console.log('ok feat is a minor release');
const notes = await generateNotes(options('@semantic-release/release-notes-generator'), context);
assert.ok(notes.includes('### Features') && notes.includes(subject), `notes leave out the commit:\n${notes}`);
console.log('ok release notes render');
