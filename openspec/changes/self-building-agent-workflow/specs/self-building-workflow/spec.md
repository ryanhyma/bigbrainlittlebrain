## ADDED Requirements

### Requirement: Support an interactive self-building loop
The agent SHALL support a workflow that loads context, plans or updates an OpenSpec change, edits workspace files, runs required checks, and reports the resulting state.

#### Scenario: Build a behavioral feature
- **WHEN** a user asks for a new behavioral feature in interactive mode
- **THEN** the agent identifies or creates the OpenSpec change before implementation, edits the code, runs tests and validation, and reports remaining work

### Requirement: Require tests for implementation work
Every implemented behavioral task SHALL add or update focused automated tests unless the task is explicitly documented as behavior-neutral.

#### Scenario: Feature task is implemented
- **WHEN** an implementation task changes observable behavior
- **THEN** the task cannot be marked complete until its focused tests and type check pass

### Requirement: Preserve workflow ownership
The self-building workflow SHALL keep behavioral requirements in OpenSpec and operational memory in `.mex`.

#### Scenario: Operational consequence exists
- **WHEN** a completed feature changes setup, architecture, conventions, or recovery
- **THEN** the workflow records that consequence in the relevant `.mex` file without duplicating the full behavioral specification
