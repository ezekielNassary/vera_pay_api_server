'use strict';

/**
 * Standalone readiness probe: `npm run health`.
 * Useful in CI and for ops scripts that need a pass/fail without parsing curl.
 */
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const baseUrl = process.env.HEALTH_URL || `http://127.0.0.1:${process.env.PORT || 3100}`;

const targets = ['/health', '/health/ready'];

(async () => {
  let failed = false;

  for (const target of targets) {
    try {
      const response = await fetch(`${baseUrl}${target}`, {
        signal: AbortSignal.timeout(5000),
      });
      const body = await response.text();
      const ok = response.ok;
      if (!ok) failed = true;
      console.log(`${ok ? 'PASS' : 'FAIL'} ${target} -> ${response.status} ${body}`);
    } catch (error) {
      failed = true;
      console.log(`FAIL ${target} -> ${error.message}`);
    }
  }

  process.exit(failed ? 1 : 0);
})();
