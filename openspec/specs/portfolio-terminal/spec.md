# Portfolio Terminal Specification

## Purpose

Let visitors explore public NurByte portfolio information through an accessible terminal in the home hero, with existing navigation always available.

## Requirements

### Requirement: Visitors can discover and run portfolio commands

The home terminal SHALL expose an immediately usable prompt and visible command controls for a fixed set of portfolio actions.

#### Scenario: The hero is opened on desktop or mobile
- **WHEN** a visitor reaches the home hero
- **THEN** the terminal identifies its purpose and offers discoverable `help`, `projects`, `about`, `contact` and `clear` actions
- **AND** keyboard input and touch controls can invoke the same actions without waiting for any initial presentation to finish
- **AND** the existing hero calls to action and scroll hint still work independently

#### Scenario: A visitor requests portfolio information
- **WHEN** a visitor runs `projects`, `about` or `contact`
- **THEN** the terminal immediately returns local content with relevant existing links
- **AND** navigation occurs only on link activation and respects standard anchor, history and focus behavior

#### Scenario: A visitor runs help or clears output
- **WHEN** a visitor runs `help` or `clear`
- **THEN** help shows the supported commands and their effects, or clear removes the command results and restores the ready state
- **AND** the terminal is ready to accept the next action without moving focus unexpectedly

### Requirement: Commands remain safe local interactions

The terminal SHALL handle text as data and resolve actions from its fixed registry. It SHALL keep input and output bounded in the active page session.

#### Scenario: Empty or unsupported input is submitted
- **WHEN** a visitor submits whitespace or an unsupported, oversized, HTML-like or multiline value
- **THEN** empty input has no effect, and unsupported input gives bounded text feedback and a way to discover help
- **AND** no submitted text executes, persists, triggers I/O or becomes a navigation target

#### Scenario: The terminal is used repeatedly
- **WHEN** a visitor submits commands repeatedly, clears the output and reloads the route
- **THEN** transcript growth is bounded and the terminal recovers its initial state on reload

### Requirement: The terminal is accessible without motion

The terminal SHALL support visible keyboard focus, a labelled prompt, usable touch controls, appropriate screen-reader feedback and a static reduced-motion presentation.

#### Scenario: A visitor operates the terminal without a pointer
- **WHEN** a visitor tabs through the hero and submits a command using the keyboard
- **THEN** focus remains visible, follows a usable order and can leave the terminal
- **AND** the result is available visually and announced once without replaying the complete transcript

#### Scenario: A visitor prefers reduced motion or has a narrow viewport
- **WHEN** reduced motion is enabled or the site is opened at a 320 CSS pixel viewport
- **THEN** the terminal remains usable without page-level horizontal overflow or involuntary page scrolling
- **AND** in reduced-motion mode, scripted typing, blinking and smooth terminal scrolling are disabled
- **AND** command output remains immediate and the home navigation and hero actions remain reachable
