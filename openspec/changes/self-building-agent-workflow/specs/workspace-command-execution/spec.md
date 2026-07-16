## ADDED Requirements

### Requirement: Execute approved development commands
The agent SHALL be able to run an explicit allowlist of workspace development commands, including tests, type checks, Mex checks, and OpenSpec validation.

#### Scenario: Approved command runs
- **WHEN** the model requests an allowlisted command with valid arguments
- **THEN** the command runs in the workspace and the tool returns exit code, output, and duration

### Requirement: Reject unauthorized commands
The command tool SHALL reject executables, arguments, shell operators, and working directories outside its allowlist and workspace boundary.

#### Scenario: Unsafe command is requested
- **WHEN** the model requests an unapproved executable or shell composition
- **THEN** the tool rejects the request without starting a process

### Requirement: Report command failures
The command tool SHALL return nonzero exit codes and captured stderr as structured results without terminating the agent process.

#### Scenario: Validation fails
- **WHEN** an approved test or validation command exits nonzero
- **THEN** the model receives the failure details and can respond or make a correction
