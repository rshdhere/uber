"""Provide the project's coding guide when a Codex session starts."""
import json
from pathlib import Path

root = Path(__file__).resolve().parents[2]
guide = (root / ".agents/rules/coding.md").read_text()
architecture = (root / ".agents/context/architecture.md").read_text()
design = root / ".agents/context/project-design.md"
kickoff = (
    "Read .agents/context/project-design.md for the reviewed project architecture."
    if design.is_file() and design.read_text().strip()
    else (root / ".agents/workflows/project-kickoff.md").read_text()
)
print(json.dumps({"hookSpecificOutput": {
    "hookEventName": "SessionStart", "additionalContext": "\n\n".join((kickoff, guide, architecture)),
}}))
