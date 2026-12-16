# Account pilot

Use the existing Neon Auth integration and database. Configure NEON_AUTH_BASE_URL, NEON_AUTH_COOKIE_SECRET (a separate random signing secret per environment) and DATABASE_URL on the server. Never use production data for preview writes. No migration is required. Profiles without a verified owner remain unlinked. Do not claim them from a browser ID.

## Local regression test

Use Node 24, Python with Playwright and Chromium, and an empty local environment without real credentials. Run npm ci, npm run lint and npm run build. Then run bash qa/check.sh. Set CHROMIUM_PATH to an installed browser if needed. The test simulates the auth provider and Neon HTTP transport and applies the Drizzle schema to disposable in-memory PostgreSQL. It exercises browser navigation, server actions, session cookies, profile isolation, a mixed-score quiz, plan priority, logout and returning access. It does not test provider password validation or email delivery.

## Release checklist

1. Verify the preview has isolated storage and auth, enable verification and recovery, configure abuse limits, and test with two synthetic accounts. Include denied requests after logout, duplicate submissions and network interruptions.
2. Review the age and guardian flow, privacy notice, retention, and recovery for unlinked profiles before admitting students. Test shared device navigation and cookie expiry.
3. Version the question bank and add reviewed Chemistry and Economics content before enabling those choices. Keep baseline evidence separate from future practice. The current unique mastery insert only supports one initial assessment per topic.
4. Add dated plans, task completion, learning sessions, and repeated practice before calculating long-term mastery. Review sources and teaching safeguards before enabling AI explanations.

## Preview isolation

A Vercel preview pauses accounts by default. Keep the inherited DATABASE_URL and NEON_AUTH_BASE_URL available for comparison. Only after verifying that a separate test branch and its auth service are isolated, set PILOT_DATABASE_URL and PILOT_AUTH_BASE_URL for that Git branch only. The guard rejects missing settings and matching endpoint hosts, including pooled variants. Host comparison alone cannot establish branch identity. Never set pilot variables to another endpoint of the production branch.
