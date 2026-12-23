// Default semantic-release config for HarperFast packages. npm-release.yaml
// uses it when the package has no semantic-release config of its own.
module.exports = {
	branches: ['main'],
	plugins: [
		['@semantic-release/commit-analyzer', { preset: 'conventionalcommits' }],
		[
			'@semantic-release/release-notes-generator',
			{
				preset: 'conventionalcommits',
				presetConfig: {
					types: [
						{ type: 'feat', section: 'Features' },
						{ type: 'fix', section: 'Bug Fixes' },
						{ type: 'perf', section: 'Performance Improvements' },
						{ type: 'refactor', section: 'Refactoring' },
						{ type: 'chore', scope: 'deps', section: 'Dependency Updates', hidden: false },
						{ type: 'chore', section: 'Chores', hidden: false },
						{ type: 'docs', section: 'Documentation' },
						{ type: 'test', section: 'Tests' },
						{ type: 'ci', section: 'Continuous Integration' },
						{ type: 'revert', section: 'Reverts' },
					],
				},
			},
		],
		'@semantic-release/npm',
		[
			'@semantic-release/git',
			{
				assets: ['package.json', 'package-lock.json'],
				message: 'chore(release): ${nextRelease.version} [skip ci]\n\n${nextRelease.notes}',
			},
		],
		'@semantic-release/github',
	],
};
