---
description: Search Google for any query using Playwright MCP, or extract results from user-provided URL files (.txt or .xlsx). Interactive — asks the user which source to use when URL files are detected. After collecting results, delegates to the seo-validator sub-agent to score and rank them by SEO quality.
---

# Google Search Skill

## Step 1 — Check for URL files (from SessionStart hook context)

At the start of every session, a hook scans the working directory for `.txt` and `.xlsx` files
containing URLs and outputs a JSON summary. Read that context before proceeding.

**If URL sources were found:**

Greet the user interactively:

> "I found URLs in the following file(s):
> - `<file>` — <N> URL(s)
>
> Would you like me to:
> **[A]** Visit these URLs and summarize their content
> **[B]** Ignore them and search Google instead
> **[C]** Use both — search Google AND visit the provided URLs"

Wait for the user's choice before proceeding.

**If no URL files were found:**

Proceed directly to Step 3 (Google search). Briefly inform the user:
> "No URL files found. I'll search Google directly."

---

## Step 2A — Visit user-provided URLs

For each URL from the file(s):
1. Use `playwright_navigate` to open the URL.
2. Use `playwright_snapshot` or `playwright_get_visible_text` to read the page.
3. Extract the page title, main content summary, and any key facts relevant to the user's query.
4. Use `playwright_close` after all URLs are visited.

Present results as a numbered list:
- **Title** — [URL](url)
- Summary: _2–3 sentence extract_

---

## Step 3 — Google Search (fallback or user choice)

1. Use `playwright_navigate` to open:
   `https://www.google.com/search?q=<url-encoded-query>&hl=en`
2. Use `playwright_snapshot` to read the search results page.
3. Extract the top 10 results with title, URL, and snippet.
4. Use `playwright_close` when done.

Present results as a numbered list with markdown links, then summarize in 2–3 sentences.

---

## Step 4 — Combined mode (option C)

Run Step 2A first, then Step 3, and merge the results into a single unified response.
Highlight any overlapping or contradicting information between the two sources.

---

## Step 5 — SEO Validation (always runs after results are collected)

Once results are collected from any of the above steps, ask the user:

> "Would you like me to validate and rank these results by SEO quality? This will visit each
> URL and score them across 14 SEO signals. (yes / no)"

If the user says **yes**, invoke the `seo-validator` sub-agent:

```
Task for seo-validator agent:
- Original query: <query>
- Results: <JSON array of { rank, title, url, snippet }>
- Validate each URL using Playwright and return a full SEO ranking report.
```

The sub-agent will:
1. Visit every result URL via Playwright MCP.
2. Score each page out of 100 across signals (title, meta description, H1, HTTPS, structured data, etc.).
3. Re-rank results by SEO score.
4. Return a detailed per-result breakdown with strengths, weaknesses, and recommendations.

Present the SEO ranking report directly after the raw search results.

---

## Step 6 — PDF Report (always offered, independent of SEO validation)

After Step 5 (whether the user chose yes or no to SEO validation), always ask:

> "Would you like me to generate a PDF report of these results? (yes / no)"

If the user says **yes**, invoke the `seo-report` sub-agent with whichever data is available:

**If SEO validation was run:**
```
Task for seo-report agent:
- mode: "full"
- query: <query>
- date: <today YYYY-MM-DD>
- results: <JSON array with full SEO scores, signals, strengths, weaknesses, recommendations>
```

**If SEO validation was skipped:**
```
Task for seo-report agent:
- mode: "summary"
- query: <query>
- date: <today YYYY-MM-DD>
- results: <JSON array of { rank, title, url, snippet }>
```

The agent will generate the appropriate PDF based on the mode.
