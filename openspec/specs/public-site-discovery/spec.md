# Public Site Discovery Specification

## Purpose

Make the NurByte home and product pages discoverable from their canonical production URLs and readable directly from their HTML responses.

## Requirements

### Requirement: Public routes expose their content and metadata

The site SHALL serve indexable HTML with distinct route-specific metadata and a canonical URL for each public marketing route.

#### Scenario: Home and product pages are requested directly
- **WHEN** a crawler or browser requests `/`, `/docflow` or `/hosts-editor` at `https://www.nurbyte.dev`
- **THEN** the successful response contains the page's main heading, meaningful body content and crawlable navigation without requiring JavaScript
- **AND** the response contains one self-referential production canonical, route-specific title and description, and social metadata whose URLs and images resolve
- **AND** any structured data represents content or entities actually present on the page

#### Scenario: An apex-host request reaches production
- **WHEN** a crawler or browser requests a public path at `https://nurbyte.dev`
- **THEN** the deployment permanently redirects to the equivalent path at `https://www.nurbyte.dev`

#### Scenario: The page is previewed before publication
- **WHEN** a nonproduction build is exposed for remote acceptance
- **THEN** existing deployment protection or an effective noindex directive prevents it from competing for indexing

### Requirement: Discovery endpoints list canonical public routes

The production site SHALL provide a robots policy and sitemap aligned with its public canonical routes.

#### Scenario: A crawler follows the discovery policy
- **WHEN** the crawler requests `/robots.txt` and follows its sitemap declaration
- **THEN** both endpoints return successful responses and the policy permits the public marketing pages
- **AND** the sitemap lists `/`, `/docflow` and `/hosts-editor` once each at `https://www.nurbyte.dev` and excludes fragments, APIs, previews and missing pages

### Requirement: Missing pages retain meaningful error semantics

The site SHALL return an accessible recovery page with an HTTP 404 and noindex for a missing route.

#### Scenario: An unknown URL is opened
- **WHEN** a crawler or browser requests an unknown path directly
- **THEN** it receives the site's 404 page with a working home recovery link and an effective noindex directive
- **AND** the HTTP status is 404
