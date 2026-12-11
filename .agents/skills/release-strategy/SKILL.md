---
name: release-strategy
description: Choose a deployment strategy for a project or environment based on workload behavior, availability requirements, hosting capabilities, and rollback evidence. Use when comparing rollouts or deciding whether to add shadow traffic or a feature flag.
---

# Choose a release strategy

Start with the workload that will change. Inspect its deployment definition, replica count, routing controls, health checks, migration plan, and release provider. Use the [release runbook](../../../tooling/release/README.md) for supported settings and the [rollout script](../../../tooling/release/deploy-release) for actual sequencing. Distinguish what the pipeline can request from what the target provider can execute.

Choose one value for `RELEASE_STRATEGY` per target. Use the project's downtime budget, capacity, and recovery objective to break ties.

| Value | Choose when | Evidence to check |
| --- | --- | --- |
| `rolling-updates` | Routine releases can replace healthy replicas in batches. | Remaining capacity can serve traffic during replacement. Old and new clients, workers, and schemas can coexist. |
| `blue-green` | The team needs a preview of the complete candidate and a quick traffic switch back. | Two full versions can run concurrently. Routing can switch between them, and both versions can read data written after cutover. |
| `canary` | A regression could affect many users and a small sample of live traffic can reveal it. | The provider supports weighted routing. Error and latency signals distinguish candidate from baseline, with enough observations at the initial 5% step to decide within the stage timeout. |
| `recreate` | Concurrent versions are unsafe or impractical and the owner accepts a service interruption. | The outage budget covers stop, start, readiness, and recovery. The previous version can restart against the resulting data. |

If a schema change makes rollback unsafe, propose a compatible migration sequence before selecting a traffic strategy. When a critical constraint is unknown, identify the specific evidence or question that would change the choice. Avoid guessing deployment capabilities from an environment name.

Evaluate these two options independently after selecting the rollout:

- Set `RELEASE_SHADOW_TRAFFIC=true` when mirrored requests can answer a concrete compatibility or performance question. Verify write isolation, suppression of outbound side effects, and enough capacity to run the candidate. Leave it disabled if those conditions are unresolved.
- Set `RELEASE_FEATURE_FLAG` to an existing flag key when exposure needs to expand by cohort independently of deployment. Verify the code path implements the flag, the provider knows the cohort policy, and the previous flag state can be restored.

Return the chosen settings, the project evidence behind them, and the most relevant alternative with the trade-off that ruled it out. State what would stop promotion, how to restore the previous revision, and which prerequisites remain unverified. Group environments that share a decision. For DR, verify standby readiness without directing production traffic there. Apply settings or initiate a rollout only when requested.
