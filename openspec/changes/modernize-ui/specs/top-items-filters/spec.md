# Spec Delta

## Purpose

Lets a signed-in user choose which top items to see (songs or artists), how many, and over what time range, then request them from Spotify.

## ADDED Requirements

### Requirement: Filter options
The filter controls SHALL offer exactly these choices. Type: songs (default) or artists. Count: 5 (default), 10, 20, 25, 30, 40 or 50. Time range: Last 4 weeks (default), Last 6 months or Last year. Labels are kept short so the full text fits in the equal-width controls.

#### Scenario: Default selection
- **WHEN** a signed-in user opens the page
- **THEN** the controls show songs, 5 and Last 4 weeks

#### Scenario: Request uses selected values
- **WHEN** the user picks artists, 20 and Last year and submits
- **THEN** the app requests the user's top 20 artists for the long-term time range

### Requirement: Aligned filter layout
On viewports at least 640px wide, the three filter controls SHALL appear in one row at equal widths, with their labels on one baseline and the submit button bottom-aligned with them. Narrower viewports SHALL stack the controls and the button vertically at full width.

#### Scenario: Desktop alignment
- **WHEN** the page is viewed at 1024px wide
- **THEN** Type, Count and Time range render side by side at identical widths, whatever their option text lengths

#### Scenario: Option text fits
- **WHEN** the page is viewed at any width of 640px or more
- **THEN** the selected option text in every filter control is shown in full, without being clipped

#### Scenario: Mobile stacking
- **WHEN** the page is viewed at 375px wide
- **THEN** each control and the submit button spans the full content width, one per row, with no horizontal scroll

### Requirement: Labeled, accessible controls
Each filter control SHALL have a visible label tied to it programmatically. Each control SHALL show a visible focus indicator when focused with the keyboard.

#### Scenario: Keyboard focus
- **WHEN** the user tabs through the filters
- **THEN** each select and the submit button shows a visible focus ring in turn

### Requirement: Loading state
While a top-items request is in progress, the app SHALL show a loading indicator that loads no third-party resources. The submit button SHALL be disabled until the request finishes.

#### Scenario: Request in progress
- **WHEN** the user submits the filters
- **THEN** a loading indicator appears and the submit button is disabled until the results render

#### Scenario: No duplicate requests
- **WHEN** the user clicks submit again while a request is in progress
- **THEN** no additional request is sent

### Requirement: Consistent page alignment
The page header (title and subtitle), the filters and the results SHALL share one content container with the same maximum width and left edge.

#### Scenario: Header aligned with content
- **WHEN** the page is viewed at any width
- **THEN** the title, subtitle, filter card and results list begin at the same horizontal position
