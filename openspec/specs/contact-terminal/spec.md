# Contact Terminal

## Purpose

Let visitors send an inquiry through an accessible terminal that fits the design of the NurByte site.

## Requirements

### Requirement: The home hero retains the original terminal presentation

The hero SHALL use the scripted terminal presentation from the pre-hotfix master. Interactive commands belong to the contact flow.

#### Scenario: A visitor opens the home hero

- **WHEN** a visitor opens the home hero on a desktop viewport
- **THEN** the original scripted output appears with its original window controls and without command inputs
- **AND** the viewport behavior from the pre-hotfix master applies

### Requirement: Visitors can send an inquiry through the contact terminal

The contact terminal SHALL guide visitors through name, topic, email, message and review. Keyboard and visible controls SHALL support all steps.

#### Scenario: An entry fails validation

- **WHEN** a visitor submits invalid contact information
- **THEN** the current input and its value remain available, with one accessible error under the prompt
- **AND** repeated attempts leave one visible error and preserve the transcript

#### Scenario: A visitor reviews or retries an inquiry

- **WHEN** a visitor submits the message draft
- **THEN** the review shows the full message and allows edits before a delivery attempt
- **AND** a failed delivery leaves the draft available for retry

### Requirement: New contact terminal output types progressively

The contact terminal SHALL display each new system response progressively while keeping the active input available and announcing the complete response to assistive technology.

#### Scenario: The visitor prefers reduced motion

- **WHEN** the visitor has reduced motion enabled
- **THEN** each response appears in full immediately without animated typing or clicks associated with that animation

#### Scenario: The visitor opts into typing sound

- **WHEN** the visitor enables typing sound
- **THEN** new typed contact responses use a brief mechanical click
- **AND** typing sound starts muted and can be muted again from the terminal bar
