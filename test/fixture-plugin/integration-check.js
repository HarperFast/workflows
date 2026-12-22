import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Checks that plugin-ci.yaml ran the setup scripts and passed integration-env.
test('setup and environment', () => {
	assert.equal(readFileSync(new URL('./built.txt', import.meta.url), 'utf8'), 'ok');
	assert.equal(process.env.FIXTURE_VALUE, 'a=b c');
	assert.equal(process.env.HARPER_INTEGRATION_TEST_LOG_DIR, '/tmp/harper-test-logs');
});
