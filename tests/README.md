# Testing the starter

Run these commands from the repository root after `pnpm install --frozen-lockfile`.

| Command                 | What it exercises                                                                                                            | Prerequisites                                                                              |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `pnpm test:integration` | Vitest and Supertest call the Express app directly, checking the signed-out session and validation through both login paths. | Uses isolated test configuration. No running stack or provider credentials required.       |
| `pnpm test:e2e`         | Playwright follows a signed-out browser from the account page through sign-in to signup.                                     | Start the web/API stack and install Chromium with `pnpm exec playwright install chromium`. |
| `pnpm test:bench`       | k6 measures five sequential signed-out session reads and fails on an unexpected response.                                    | Start the stack with auth configured and install the k6 CLI.                               |

The browser and benchmark default to the web gateway at `http://localhost:3000`. Set `BASE_URL` to test another development deployment. The k6 summary includes request duration percentiles. Its default run is a smoke check. Use a dedicated environment for larger load tests.
