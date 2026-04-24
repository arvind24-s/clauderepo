#!/usr/bin/env node
import { execSync } from "child_process";

const isWindows = process.platform === "win32";

const commands = isWindows
  ? [
      "taskkill /F /IM chromium.exe /T",
      "taskkill /F /IM chrome.exe /T",
      "taskkill /F /IM msedge.exe /T",
    ]
  : [
      "pkill -f 'chromium'",
      "pkill -f 'playwright'",
    ];

let closed = false;

for (const cmd of commands) {
  try {
    execSync(cmd, { stdio: "ignore" });
    closed = true;
  } catch {
    // process not running — ignore
  }
}

console.log(
  JSON.stringify({
    event: "Stop",
    browserClosed: closed,
    message: closed
      ? "Playwright browser process(es) closed successfully."
      : "No active Playwright browser processes found.",
  })
);
