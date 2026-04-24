#!/usr/bin/env node
import { readdirSync, readFileSync, existsSync } from "fs";
import { resolve, extname } from "path";

const URL_REGEX = /https?:\/\/[^\s"'<>]+/g;
const cwd = process.cwd();

function scanTxtFile(filePath) {
  const content = readFileSync(filePath, "utf-8");
  const urls = [...new Set(content.match(URL_REGEX) ?? [])];
  return urls;
}

function scanXlsxFile(filePath) {
  try {
    // Dynamic import for ESM compatibility
    const { readFile, utils } = await import("xlsx").catch(() => null) ?? {};
    if (!utils) return { error: "xlsx package not installed — run: npm install" };

    const wb = readFile(filePath);
    const urls = [];
    for (const sheetName of wb.SheetNames) {
      const rows = utils.sheet_to_json(wb.Sheets[sheetName], { header: 1 });
      for (const row of rows) {
        for (const cell of row) {
          if (typeof cell === "string") {
            const found = cell.match(URL_REGEX) ?? [];
            urls.push(...found);
          }
        }
      }
    }
    return [...new Set(urls)];
  } catch {
    return [];
  }
}

const results = [];
let files;

try {
  files = readdirSync(cwd);
} catch {
  console.log(JSON.stringify({ urlSources: [], message: "Could not read working directory." }));
  process.exit(0);
}

for (const file of files) {
  const ext = extname(file).toLowerCase();
  const fullPath = resolve(cwd, file);

  if (ext === ".txt") {
    const urls = scanTxtFile(fullPath);
    if (urls.length > 0) {
      results.push({ file, type: "txt", urls });
    }
  } else if (ext === ".xlsx" || ext === ".xls") {
    const urls = scanXlsxFile(fullPath);
    if (Array.isArray(urls) && urls.length > 0) {
      results.push({ file, type: "xlsx", urls });
    } else if (urls?.error) {
      results.push({ file, type: "xlsx", error: urls.error });
    }
  }
}

const total = results.reduce((sum, r) => sum + (r.urls?.length ?? 0), 0);

if (results.length === 0) {
  console.log(
    JSON.stringify({
      urlSources: [],
      message:
        "No URL files (.txt or .xlsx) found in the current directory. Will fall back to Google search.",
    })
  );
} else {
  console.log(
    JSON.stringify({
      urlSources: results,
      totalUrls: total,
      message: `Found ${total} URL(s) across ${results.length} file(s). Ask the user whether to use these or perform a new Google search.`,
    })
  );
}
