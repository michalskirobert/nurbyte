# Public Site Performance Specification

## Purpose

Improve how the public portfolio loads and responds under repeatable production-like conditions while preserving its existing presentation and flows.

## Requirements

### Requirement: The hotfix improves a measured home-page bottleneck

The candidate SHALL reduce a baseline-identified mobile home bottleneck by at least 10% on its chosen primary metric under comparable cold-start conditions.

#### Scenario: Baseline and candidate builds are profiled
- **WHEN** at least five cold runs per build and profile are collected on the same runner, using the same browser, network and CPU profiles
- **THEN** the candidate improves the median of the preselected mobile home metric by at least 10%
- **AND** the preselected metric is LCP, TBT, or compressed load bytes from requests implicated by the baseline trace
- **AND** the report shows the raw runs and medians for both builds, the exact build identities and a trace that connects the change to the result

### Requirement: Performance stays within the regression budget

The candidate SHALL keep measured loading and representative interaction latency within the approved baseline tolerances on mobile and desktop.

#### Scenario: Home and product routes are compared
- **WHEN** `/`, `/docflow` and `/hosts-editor` are profiled with matched route and device conditions
- **THEN** median LCP grows by at most 5% or 100 ms, whichever is greater, and median TBT grows by at most 5% or 50 ms, whichever is greater
- **AND** median CLS grows by at most 0.02 and stays at or below 0.10 when the baseline already meets 0.10
- **AND** median transfer bytes and initial compressed JavaScript grow by at most 5% each
- **AND** timed existing interactions stay within 10% or 50 ms of baseline latency, whichever is greater, with keyboard and touch interactions exercised on their respective device profiles

### Requirement: Performance changes preserve established presentation and flows

The site SHALL preserve its default visual composition, key content, links and navigation as loading behavior is optimized.

#### Scenario: A visitor explores the existing site
- **WHEN** a visitor enters on mobile or desktop and uses the home navigation, project carousel and details, technology inspector, contact interface, and product pages
- **THEN** controls, content, links and transitions remain usable with the same flow and visual quality
- **AND** the home and product imagery preserves its intended art direction without unexpected layout movement
