# Google Playwright Search Plugin

> An end-to-end search intelligence plugin for **Claude Code** — search Google, validate SEO across 14 signals, and generate professional PDF reports. Fully interactive at every step.

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Plugin Structure](#plugin-structure)
- [Requirements](#requirements)
- [Installation](#installation)
- [Usage](#usage)
  - [Starting the Plugin](#starting-the-plugin)
  - [Interactive Flow](#interactive-flow)
  - [Using URL Files](#using-url-files)
  - [SEO Validation](#seo-validation)
  - [PDF Report](#pdf-report)
- [Hooks](#hooks)
- [Agents](#agents)
- [SEO Signals Reference](#seo-signals-reference)
- [Sample Report](#sample-report)
- [Marketplace](#marketplace)

---

## Overview

The **Google Playwright Search Plugin** turns Claude Code into a full-cycle search research tool. It uses a headless Playwright browser to search Google, optionally reads URLs from `.txt` or `.xlsx` files you provide, scores each result across 14 on-page SEO signals, and exports a formatted PDF report — all without leaving your terminal.

```
User query
    │
    ▼
[ SessionStart Hook ]  ──── scans working dir for .txt / .xlsx URL files
    │
    ▼
[ google-search skill ]  ── interactive: use file URLs / Google / both
    │
    ▼
[ seo-validator agent ]  ── optional: scores 14 SEO signals per result
    │
    ▼
[ seo-report agent ]  ───── optional: exports PDF (with or without SEO scores)
    │
    ▼
[ Stop Hook ]  ──────────── auto-closes Playwright browser
```

---

## Features

| Feature | Description |
|---|---|
| **Google Search** | Headless Playwright browser searches Google and extracts top 10 results |
| **URL File Support** | Reads URLs from `.txt` or `.xlsx` files in your working directory |
| **Interactive Prompts** | Asks user at every decision point — no silent assumptions |
| **SEO Validation** | Scores each result out of 100 across 14 on-page signals |
| **PDF Report** | Professional report in *full* (SEO-scored) or *summary* (raw results) mode |
| **Browser Auto-Close** | Stop hook kills Playwright processes when session ends |
| **Cross-Platform** | Works on Windows, macOS, and Linux |

---

## Plugin Structure

```
google-playright-search-plugin/
├── .claude-plugin/
│   └── plugin.json              # Plugin manifest
├── .mcp.json                    # Playwright MCP server config
├── marketplace.json             # Marketplace metadata
├── package.json                 # Node dependencies (xlsx)
├── README.md                    # This file
├── hooks/
│   ├── hooks.json               # SessionStart + Stop hook definitions
│   ├── scan-url-files.js        # Scans .txt/.xlsx for URLs at session start
│   └── close-browser.js        # Kills browser processes on session stop
├── skills/
│   └── google-search/
│       └── SKILL.md             # Main search skill (interactive flow)
└── agents/
    ├── seo-validator/
    │   └── AGENT.md             # SEO scoring sub-agent
    └── seo-report/
        └── AGENT.md             # PDF report sub-agent
```

---

## Requirements

| Requirement | Version |
|---|---|
| Claude Code | >= 1.0.0 |
| Node.js | >= 18.0.0 |
| Python | >= 3.8 |
| `@playwright/mcp` | latest (auto-started via `.mcp.json`) |
| `reportlab` (Python) | >= 3.6.0 |
| `xlsx` (npm) | ^0.18.5 |

---

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/arvind24-s/clauderepo.git
cd clauderepo
```

### 2. Install Node dependencies

```bash
npm install
```

### 3. Install Python dependencies

```bash
pip install reportlab
```

### 4. Load the plugin

```bash
claude --plugin-dir ./clauderepo
```

> The Playwright MCP server (`@playwright/mcp`) is configured in `.mcp.json` and starts automatically — no manual setup needed.

---

## Usage

### Starting the Plugin

```bash
claude --plugin-dir ./google-playright-search-plugin
```

Then invoke the skill:

```
/google-playwright-search:google-search <your query>
```

**Example:**
```
/google-playwright-search:google-search Service offerings of Tier 1 and Tier 2 IT companies
```

---

### Interactive Flow

Every step prompts you for a decision. Nothing runs silently.

```
Step 1 — URL File Check (automatic at session start)
┌─────────────────────────────────────────────────────────┐
│ I found URLs in the following file(s):                  │
│   - urls.txt — 5 URLs                                   │
│                                                         │
│ [A] Visit these URLs and summarize content              │
│ [B] Ignore them and search Google instead               │
│ [C] Use both — search Google AND visit provided URLs    │
└─────────────────────────────────────────────────────────┘

Step 2 — Results collected (top 10 shown)

Step 3 — SEO Validation prompt
┌─────────────────────────────────────────────────────────┐
│ Would you like me to validate and rank these results    │
│ by SEO quality? Scores 14 signals per URL. (yes / no)  │
└─────────────────────────────────────────────────────────┘

Step 4 — PDF Report prompt
┌─────────────────────────────────────────────────────────┐
│ Would you like me to generate a PDF report? (yes / no) │
└─────────────────────────────────────────────────────────┘
```

---

### Using URL Files

Place a `.txt` file in your working directory with one URL per line:

**urls.txt**
```
https://www.ltimindtree.com/services
https://www.persistent.com/services
https://www.cognizant.com/us/en/services
```

Or an `.xlsx` file with URLs in any column. The `SessionStart` hook auto-detects these and surfaces them before your first query.

---

### SEO Validation

When you choose SEO validation, the `seo-validator` agent:

1. Visits each result URL using Playwright
2. Extracts on-page signals via JavaScript
3. Scores each page out of **100 points** across **14 signals**
4. Re-ranks results by SEO score
5. Returns a breakdown table per result

**Example output:**

```
SEO Ranking Report — "IT company service offerings"

| Rank | Score  | Grade | Title                         |
|------|--------|-------|-------------------------------|
|  1   | 91/100 |   A   | Service Offerings — LTIMindtree |
|  2   | 84/100 |   B   | Persistent Systems Official   |
|  3   | 76/100 |   B   | Cognizant Retail PEAK Matrix  |
|  4   | 68/100 |   C   | Top 10 Accenture Competitors  |
| ...  |  ...   |  ...  | ...                           |
```

---

### PDF Report

The `seo-report` agent generates a PDF in two modes:

| Mode | When | Contents |
|---|---|---|
| **full** | After SEO validation | Cover, Summary, Leaderboard, Heatmap, Per-result breakdown, Recommendations, Methodology |
| **summary** | Without SEO validation | Cover, Summary, Results table, Per-result detail, Key insights |

**Output file:** `seo-report-<query>-<YYYY-MM-DD>.pdf` in your working directory.

---

## Hooks

### SessionStart — `hooks/scan-url-files.js`

Runs automatically when a Claude Code session begins. Scans the current working directory for `.txt` and `.xlsx` files containing URLs.

**Output (no files found):**
```json
{
  "urlSources": [],
  "message": "No URL files found. Will fall back to Google search."
}
```

**Output (files found):**
```json
{
  "urlSources": [
    { "file": "urls.txt", "type": "txt", "urls": ["https://...", "https://..."] }
  ],
  "totalUrls": 5,
  "message": "Found 5 URL(s) across 1 file(s). Ask the user whether to use these or search Google."
}
```

---

### Stop — `hooks/close-browser.js`

Runs automatically when the session ends. Kills any Playwright/Chromium processes to prevent orphaned browser instances.

| Platform | Command |
|---|---|
| Windows | `taskkill /F /IM chromium.exe /T` |
| macOS / Linux | `pkill -f chromium` |

**Output:**
```json
{
  "event": "Stop",
  "browserClosed": true,
  "message": "Playwright browser process(es) closed successfully."
}
```

---

## Agents

### `seo-validator`

Invoked by the `google-search` skill after results are collected.

- Visits every result URL via `playwright_navigate`
- Extracts SEO signals via `playwright_evaluate` (JS injection)
- Scores each result out of 100
- Returns markdown ranking report
- Hands off to `seo-report` agent if user requests PDF

### `seo-report`

Invoked by `seo-validator` (full mode) or directly by `google-search` skill (summary mode).

- Builds a print-ready PDF using `reportlab`
- Saves to current working directory
- Confirms filename and top score to the user

---

## SEO Signals Reference

| # | Signal | Max Score | Criteria |
|---|--------|-----------|----------|
| 1 | Title Tag | 8 | Present and 50–60 characters |
| 2 | Meta Description | 8 | Present and 140–160 characters |
| 3 | H1 Tag | 8 | Exactly one H1 element |
| 4 | HTTPS | 10 | Secure URL (https://) |
| 5 | Mobile Viewport | 7 | `<meta name="viewport">` present |
| 6 | Structured Data | 8 | At least one `application/ld+json` block |
| 7 | Open Graph Tags | 5 | `og:` meta tags present |
| 8 | Image Alt Coverage | 7 | All `<img>` elements have `alt` attributes |
| 9 | Word Count | 10 | 600+ words = full; 300–599 = half; <300 = 0 |
| 10 | Canonical Tag | 5 | `<link rel="canonical">` present |
| 11 | H2 Subheadings | 5 | 2 or more `<h2>` elements |
| 12 | Page Loads | 5 | No navigation error |
| 13 | Twitter Card | 4 | `twitter:` meta tags present |
| 14 | Internal Links | 5 | Has internal navigation links |
| | **Total** | **100** | |

**Grade scale:**

| Grade | Score Range |
|---|---|
| A | 85–100 |
| B | 70–84 |
| C | 55–69 |
| D | 40–54 |
| F | Below 40 |

---

## Sample Report

Below is a sample output from a real run of this plugin querying:
**"Service Offerings of Tier 1 and Tier 2 IT companies like Persistent, LTIMindtree, Accenture, Cognizant"**

---

### Search Results (Summary mode — no SEO validation)

| # | Title | Domain | Snippet |
|---|-------|--------|---------|
| 1 | Service Offerings — LTIMindtree | ltimindtree.com | Full portfolio: App Dev, Cloud, Cybersecurity, Analytics, Outsourced Product Engineering |
| 2 | Cognizant vs LTIMindtree 2026 — Gartner | gartner.com | Peer comparison of custom software development services |
| 3 | Accenture vs LTIMindtree 2026 — Gartner | gartner.com | Business analytics services peer comparison |
| 4 | Top 10 Accenture Competitors 2026 | entrans.ai | Competitive landscape including Persistent, Cognizant, LTIMindtree |
| 5 | Magic Quadrant: Public Cloud IT — Accenture | accenture.com | Gartner MQ positioning for cloud transformation services |
| 6 | Infosys, Cognizant, Accenture, LTIMindtree commit $1.5B to Oracle AI | analyticsindiamag.com | AI platform investment news across Tier 1 & Tier 2 |
| 7 | LTIMindtree vs Persistent 2026 — Gartner | gartner.com | Cloud IT transformation services comparison |
| 8 | Persistent Systems Official Site | persistent.com | Cloud, AI, engineering and product development services |
| 9 | Cognizant Retail & CPG PEAK Matrix 2025 | cognizant.com | Everest Group positioning for Cognizant retail services |
| 10 | Top IT Stocks 2026 — BusinessToday | businesstoday.in | Coverage of Persistent, LTIMindtree, TCS, Infosys service stacks |

---

### Key Insights from Report

**Tier 1 — Global Scale**

| Company | Key Services |
|---|---|
| Accenture | AI Refinery, Oracle Cloud, Life Sciences digital, IAM, cloud transformation |
| Cognizant | Retail/CPG digital, IPA, AI ($1B investment, 50 agentic AI use cases) |

**Tier 2 — Engineering-led**

| Company | Key Services |
|---|---|
| LTIMindtree | App modernisation, Cloud GenAI ops, Cybersecurity (220+ clients), product engineering |
| Persistent | Cloud lifecycle, IoT, GenAI (Topaz platform), BFS/Healthcare/Hi-Tech verticals |

> All four companies are converging on **Agentic AI and multi-cloud platforms** as primary growth bets in 2026, with combined Oracle AI platform commitments exceeding **$1.5B**.

---

### PDF Report Preview

The generated PDF (`seo-report-IT-company-service-offerings-2026-04-24.pdf`) contains:

```
Page 1 — Cover
  ┌────────────────────────────────────┐
  │      Search Results Report         │
  │  Query: "Service Offerings of      │
  │   Tier 1 & Tier 2 IT Companies"    │
  │  Generated: 2026-04-24             │
  │  ┌──────────┬─────────────────┐    │
  │  │  Tier 1  │     Tier 2      │    │
  │  ├──────────┼─────────────────┤    │
  │  │Accenture │  LTIMindtree    │    │
  │  │Cognizant │  Persistent     │    │
  │  └──────────┴─────────────────┘    │
  └────────────────────────────────────┘

Page 2 — Executive Summary + Metrics Table
Page 3 — Top 10 Results Table
Page 4 — Per-Result Detail (all 10 results)
Page 5 — Key Insights (Tier 1 vs Tier 2 tables + trend narrative)
```

---

## Marketplace

This plugin is listed on the Claude Code plugin marketplace.

- **Repository:** [github.com/arvind24-s/clauderepo](https://github.com/arvind24-s/clauderepo)
- **Issues:** [github.com/arvind24-s/clauderepo/issues](https://github.com/arvind24-s/clauderepo/issues)
- **Version:** 1.0.0
- **License:** MIT

### Install from GitHub

```bash
git clone https://github.com/arvind24-s/clauderepo.git
cd clauderepo
npm install && pip install reportlab
claude --plugin-dir .
```

---

*Powered by [Claude Code](https://claude.ai/code) · Built with [@playwright/mcp](https://www.npmjs.com/package/@playwright/mcp) · Reports by [ReportLab](https://www.reportlab.com/)*
