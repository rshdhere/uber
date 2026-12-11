# Launchbase engineering instructions

At session start, follow the [project kickoff workflow](.agents/workflows/project-kickoff.md). On first use, ask for the project’s Excalidraw diagram before starting implementation. On subsequent sessions, read the reviewed design in `.agents/context/project-design.md`.

Every coding agent must follow [.agents/rules/coding.md](.agents/rules/coding.md). Write the smallest clear change that completes the task. Use descriptive names and short functions, explain non-obvious decisions, and return meaningful HTTP status codes with clear client-facing errors.

Every agent must read and follow the [commit-message skill](.agents/skills/commit-message/SKILL.md) whenever drafting, suggesting, editing, or submitting a Git commit message. This applies to every commit type, including amendments, even when the user only asks for a suggested message.

All agents must use the `.yaml` extension for project-owned YAML files, including GitHub workflows and composite action metadata. When editing an existing `.yml` file, rename it to `.yaml` and update its references in the same change.

For changes under `apps/api/`, follow the matching [API folder rules](.agents/rules/api/README.md). Before changing an endpoint, follow its caller through the router, handler, service, and any persistence or external integration it uses. Use the [feature module guide](apps/api/v1/src/modules/README.md) to decide where the change belongs. At review time, check the diff against the applicable folder rules and verify the affected request path. For new or changed API contracts, follow the [protocol-selection rules](.agents/rules/architecture.md) and [contract guide](contracts/README.md).

Every new API endpoint or operation, across all versions, must ship with a consumer-facing update in `apps/docs/` in the same pull request. Document how to call it, required authentication, and expected success and error responses. Before merging, verify that the docs match the implementation and the versioned API contract.

For task graphs, builds, caching, environment variables, and CI changes, follow the [Turborepo rules](.agents/rules/turborepo.md).

Use [.agents/context/architecture.md](.agents/context/architecture.md) for the codebase map. Read the relevant guides under `.agents/rules/` and `.agents/workflows/`. Project skills live in `.agents/skills/`; Claude and Codex share that directory. Use the `oss-contribution` skill for upstream issue discovery or PR preparation.

Monitor available RAM and swap. Keep focused checks local when memory permits. Use Codex Cloud for heavy workloads and validate the exact current changes there. If cloud access is unavailable, report the blocker and continue lightweight work.

<!-- BEGIN:turborepo-agent-rules -->

# This is NOT the Turborepo you know

Turborepo configuration, task behavior, and CLI commands can vary between installed versions and may differ from your training data. Resolve the `turbo` package from this file's directory or relevant workspace; in monorepos, it may not be visible from the repository root. For example, run `node -p "require.resolve('turbo/package.json')"` from a workspace that depends on `turbo`.

Read `docs/README.md` inside that installed package first, then read the relevant pages from its `docs/` directory before changing Turborepo configuration or commands. Heed deprecation notices. These bundled docs match the installed package version and are available without network access.

This block is written and re-added by `turbo` before repository-scoped commands when an AI agent is detected. In the Turborepo source repository, its template is defined in `crates/turborepo-cli/src/cli/agent_guidance.rs`. Removing the managed block while updates are enabled means a later qualifying invocation will add it again. Set `"agentGuidance": true` in the root `turbo.json` or `turbo.jsonc` to opt in; this does not remove an existing block. Keep the block committed with your work to avoid an uncommitted change on the next agent invocation.
<!-- END:turborepo-agent-rules -->
