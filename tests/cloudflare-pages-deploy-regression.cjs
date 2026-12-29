const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const workflow = fs.readFileSync(
  path.resolve(__dirname, '..', '.github', 'workflows', 'deploy-cloudflare-pages.yml'),
  'utf8',
);

// Production deploys are triggered by pushes to main; manual dispatch remains available.
assert.match(workflow, /push:\s*\n\s+branches:\s*\n\s+- main/);
assert.match(workflow, /workflow_dispatch:/);
// Actions are pinned to a full commit SHA (supply-chain hardening); the
// trailing comment records the corresponding release tag.
assert.match(workflow, /uses: cloudflare\/wrangler-action@[0-9a-f]{40} # v3/);
assert.match(workflow, /apiToken: \$\{\{ secrets\.CLOUDFLARE_API_TOKEN \}\}/);
assert.match(workflow, /accountId: \$\{\{ secrets\.CLOUDFLARE_ACCOUNT_ID \}\}/);
assert.match(workflow, /pages deploy \.\s*\n\s+--project-name=tenmei-mori\s*\n\s+--branch=main/);

console.log('Cloudflare Pages deployment workflow contract passed');
