## ADDED Requirements

### Requirement: Inspect repository changes
The agent SHALL be able to request Git status and a diff limited to the workspace repository.

#### Scenario: Changes are present
- **WHEN** the model requests repository review
- **THEN** the tool returns changed paths and the relevant diff without modifying the worktree

### Requirement: Prepare a commit plan
The agent SHALL be able to summarize a proposed commit scope and required verification results before committing.

#### Scenario: Commit plan is requested
- **WHEN** tests and required checks have completed
- **THEN** the tool returns the proposed message, changed paths, and check results for user review

### Requirement: Require confirmation for commits
The system SHALL require explicit user confirmation before executing a Git commit.

#### Scenario: User has not confirmed
- **WHEN** the model requests a commit without confirmation
- **THEN** no commit is created and the tool reports that confirmation is required

#### Scenario: User confirms
- **WHEN** the user explicitly confirms the displayed commit plan
- **THEN** the system creates the commit with the approved message and returns the resulting commit identifier
