# All Work — Work Tracker Dashboard

A redesigned work-tracking dashboard that helps production teams quickly identify urgent tasks, blocked work, upcoming deadlines, and overall workload across multiple clients.

## Project Overview

The dashboard redesign focuses on answering three important questions when someone opens the screen at 10 AM:

1. **What needs my attention first?** — Identify urgent, overdue, and blocked work.
2. **What is happening across the team?** — Understand workload, task progress, and client activity.
3. **What should I work on next?** — Find and filter tasks by priority, status, client, and search.

The goal is to make important information easier to identify without requiring users to inspect all 50 jobs individually.

## Features

- Dashboard overview with key work statistics.
- Priority-focused work section.
- Work items grouped by useful information and status.
- Client overview and workload visibility.
- Search and filtering functionality.
- Responsive layout for desktop and mobile screens.
- Light and dark themes.
- Normal, empty, and overloaded demo states.
- Overloaded mode displays 5× the normal workload.
- Real data loaded from JSON files.

## Design Decisions

### What I removed
- Reduced unnecessary visual competition between work items.
- Avoided giving every task the same visual importance.
- Removed repetitive information from areas where it did not help users make decisions.

### What I grouped
- Grouped related work information into dashboard sections.
- Organized tasks using status and priority.
- Kept client-related information together to make workload easier to understand.

### What I moved
- Prioritized important work near the top of the dashboard.
- Made search and filters accessible near the work list.
- Kept detailed task information in the main work area instead of giving every item equal prominence.

These changes are intended to help users identify what needs attention first and navigate the workload more efficiently.

## Technology Stack

- HTML5
- CSS3
- Vanilla JavaScript
- JSON

No frontend framework or additional installation is required.

## Project Structure

```text
all-work-dashboard/
├── data/
│   ├── work-items.json
│   └── people-and-clients.json
├── docs/
├── index.html
├── styles.css
├── app.js
└── README.md
```

## Data

The dashboard loads its information from:

- `data/work-items.json` — work items, priorities, statuses, owners, clients, and due dates.
- `data/people-and-clients.json` — team member details and client information.

Search, filters, and dashboard sections operate on the loaded data rather than a hard-coded visual mockup.

## Running Locally

Opening `index.html` directly may prevent JSON data from loading. Run a local server instead.

Using Python:

```bash
python3 -m http.server 8000
```

Or using Node.js:

```bash
npx serve .
```

Open `http://localhost:8000` in your browser.

## Demo States

The dashboard includes three modes:

- **Normal:** Displays the standard dataset.
- **Empty:** Demonstrates how the dashboard behaves when there are no work items.
- **Overloaded:** Displays five times the normal workload to test the interface with a larger dataset.

## Responsive Design and Themes

The interface supports laptop and mobile screen sizes. It also includes light and dark themes for different viewing preferences.

## AI Tools Usage

ChatGPT was used as an AI assistance tool during development for guidance on code structure, responsive styling, JavaScript functionality, debugging, and improving the dashboard layout.

The generated suggestions were reviewed, integrated, and tested as part of the implementation.

## Deployment

Live Demo: https://kundankumar23.github.io/all-work-dashboard/

GitHub Repository: https://github.com/kundankumar23/all-work-dashboard