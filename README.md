# SAMO CyberShield: Verified Security Evidence Pack

Lane 3 candidate for the Knolo Open-Source Challenge #294, by Samuel Motlagh (SAMO UNITED). Original fictional policy and decision fixtures, built and tested with AI assistance. Apache-2.0 applies only to this original example, not existing SAMO products. No real credentials, production policy, customer data, external security tests or live systems are included.

## Demonstration

The retired SEC-017-v1 rule permits export with review alone; active SEC-017-v2 additionally requires synthetic data, owner authorization, a matching digest and a reviewer distinct from the author. A separate local evaluator returns HOLD if any requirement is missing. Its 250 tests cover a 243-case combination matrix, malformed inputs and explicit reasons. The three retrieved documents separately identify the active rule, retired rule and synthetic example decisions. These samples do not demonstrate actual authorization, real-world security or a customer's policy.

## Evidence and reproduction

- Node.js 24.22.3; existing published Knolo packages @knolo/box 0.1.3, @knolo/cli 6.2.12, @knolo/mcp 0.2.5. These patch versions are one increment above the versions originally listed in the challenge. No new installation was needed for this verification on Windows.
- `npm test` runs the dependency-free decision tests. Alternatively `node --test policy.test.mjs`.
- `npm install --ignore-scripts --no-audit --no-fund` and `npm run knolo` rebuild and query a fresh local image. `KNOLO_RUNTIME_DIR` can point at an already-installed matching runtime directory. A rebuild may have a different image byte digest; for the exact submitted evidence use the included image.
- `node node_modules/@knolo/cli/bin/knolo.mjs verify evidence/skills.v5`
- For each `active`, `retired`, `cases`: `node node_modules/@knolo/cli/bin/knolo.mjs receipt verify evidence/<name>.receipt.json --pack evidence/skills.v5`; then replace `verify` with `cite`. The included verification files contain actual CLI output.

Recorded pin SHA-256: `afe9e5d06d7c91ad5b1859dec4f3ceba7de2c061441c78ef1047fc4bc2f088e1`.

State root: `sha256-77ef90ff3ca2c89dc4a87279e450bea667d036033c4a967c170c37c1fd1e67dc`.

The local image verify succeeded, three real stdio MCP queries retrieved the intended markers, three redacted portable receipts were exported, and all three receipt verify and cite calls succeeded. A receipt's `decision: allow` concerns permission to read the retrieved image chunks, not permission to release data. A Knolo receipt verifies retrieved evidence and replay integrity, not the truth or approval of the underlying fictional claim.

No network service, model call, hosted vector index, or real authorization is asserted. The source and evidence are provided as an original demonstration.
