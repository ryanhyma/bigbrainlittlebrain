## ADDED Requirements

### Requirement: Load project operating context
The agent SHALL be able to load `.mex/ROUTER.md` and `.mex/HEARTBEAT.md` from the workspace before performing a self-building task.

#### Scenario: Context is available
- **WHEN** a run requests project context
- **THEN** the tool returns the current router and authoritative Mex heartbeat contents

### Requirement: Load active change context
The agent SHALL be able to identify and load the active OpenSpec change artifacts relevant to the current task.

#### Scenario: Active change exists
- **WHEN** an OpenSpec change is present under `openspec/changes/`
- **THEN** the tool returns its status and applicable proposal, specs, design, and tasks paths

#### Scenario: No active change exists
- **WHEN** no active OpenSpec change exists
- **THEN** the tool reports that no change is active without failing the agent run

### Requirement: Keep context workspace-scoped
The context loader SHALL reject paths outside the configured workspace root.

#### Scenario: Path escape is requested
- **WHEN** a context request resolves outside the workspace
- **THEN** the tool rejects it and reads no file
