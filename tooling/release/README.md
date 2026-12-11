# Release runbook

## Deployment strategies

Use the project skill [`$release-strategy`](../../.agents/skills/release-strategy/SKILL.md) to choose a rollout for a workload and identify the provider capabilities it requires.

Set the Actions variable `RELEASE_STRATEGY` on each GitHub environment. Set staging to the same strategy as production to rehearse traffic changes and rollback before a live release.

| Value                       | Rollout sequence                                                                                                                                                                                  |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `rolling-updates` (default) | Replace instances in bounded batches. The provider waits for readiness before advancing each batch. Verify the completed rollout.                                                                 |
| `blue-green`                | Start the candidate alongside the current release. Verify it through a preview endpoint, switch traffic to it, then verify the active endpoint. Keep the previous release available for rollback. |
| `canary`                    | Start and verify the candidate, then route 5%, 25%, 50%, and 100% of traffic to it. Wait for analysis at each step before increasing traffic.                                                     |
| `recreate`                  | Stop the active revision, start the candidate, then verify readiness. This strategy incurs downtime. Use it where running two active versions is unsafe.                                          |

### Optional shadow traffic and feature flags

These environment Actions variables apply independently of the rollout strategy. Both are disabled by default.

- Set `RELEASE_SHADOW_TRAFFIC=true` to evaluate the candidate before changing live traffic. The provider starts an isolated candidate, mirrors eligible traffic while the current revision serves responses, checks candidate behavior and latency, then removes the mirror. For recreate targets, enable shadowing only if an isolated copy can safely run alongside the active version.
- Set `RELEASE_FEATURE_FLAG` to a flag key to enable that feature **after** the deployed revision passes verification. Configure the eligible cohort and exposure in the flag service. The provider applies that policy and checks flagged behavior before the next environment proceeds. The application must already implement the flag.

## Connect the deployment provider

The template supplies the orchestration. To enable live delivery:

1. Implement the executable `tooling/release/release-provider` described in the provider contract for your hosting platform. The [stage workflow](../../.github/workflows/promote-stage.yaml) calls the [rollout script](deploy-release) with the full commit SHA and exact environment name. Make retries safe. Resolve the SHA to the same immutable release artifact at each stage, deploy it, and wait until the target reports that revision healthy before exiting successfully. Run the relevant integration or performance checks before returning success from the corresponding testing stage.
2. Configure the target for each GitHub environment using the environment variable `DEPLOY_TARGET` and, if needed, the environment secret `DEPLOY_TOKEN`. The script receives both and `LAUNCHBASE_ENVIRONMENT`; pass the environment name into the deployed API processes for observability.
3. Set the GitHub **repository Actions variable** `RELEASE_PROMOTION_ENABLED` to `true`. The next push to `main` starts delivery. Open **Actions → Promote release** to see the revision, active stage, approvals, and failures.

A running promotion is allowed to finish. With multiple pushes during that run, GitHub concurrency can replace an older pending run with a newer one.

## Provider contract

The rollout script calls `tooling/release/release-provider OPERATION SHA ENVIRONMENT STRATEGY [PERCENT_OR_FLAG_KEY]`. Implement the operations used by the strategies enabled for your targets:

- `prepare` checks prerequisites and records the last known good artifact and routing state. Persist this baseline per target and candidate across retries.
- `roll` performs a rolling update. `stage` starts an isolated candidate with zero live traffic. `verify-preview` checks its health and revision.
- `traffic` sets the candidate's absolute traffic percentage. `analyze` waits for a representative observation window and evaluates candidate error rate and latency against the baseline. Configure thresholds and minimum sample counts for the service; insufficient evidence must stop advancement.
- `stop` waits for the active revision to stop; `start` starts the requested SHA. Rollback must be able to restart the previous revision after either step fails.
- `shadow-start` installs the mirror with isolated writes and external side effects suppressed. `shadow-analyze` waits for enough comparable requests and fails on regressions. `shadow-stop` removes the mirror and releases shadow resources.
- `flag-enable KEY` applies the configured cohort policy; `flag-verify KEY` verifies exposure and application behavior. During `prepare`, capture the original flag state and validate the key and cohort. On rollback, restore the flag state and remove any partial shadow resources along with restoring the release.
- `verify` checks the deployed revision, readiness, and stage-specific tests. For DR, route test traffic within the standby target.
- `rollback` restores and verifies the recorded baseline. A failed rollout step invokes rollback and the workflow fails even when recovery succeeds. Runner termination can interrupt the script; configure provider-side rollout deadlines and recovery for that case. Use schema changes compatible with both revisions throughout the rollback window.
