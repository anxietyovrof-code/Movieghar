#!/usr/bin/env python3
"""Static mobile-stability regression checks for Movieghar.

These checks protect existing low-work rendering safeguards. They do not
replace real-device profiling, browser automation, or crash-log analysis.
"""
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[1]


def require(condition, message):
    if not condition:
        print(f"FAIL: {message}")
        return False
    print(f"PASS: {message}")
    return True


def main():
    app_path = ROOT / "js/app.js"
    css_path = ROOT / "css/app.css"
    html_path = ROOT / "index.html"
    ok = True

    if not require(app_path.is_file(), "js/app.js exists"):
        return 1
    if not require(css_path.is_file(), "css/app.css exists"):
        return 1
    app = app_path.read_text(encoding="utf-8")
    css = css_path.read_text(encoding="utf-8")
    html = html_path.read_text(encoding="utf-8") if html_path.exists() else ""

    ok &= require(len(app.encode("utf-8")) <= 900_000,
                  "app.js stays below the 900 KB source-size guard")
    render = re.search(r"function renderAll\s*\(\)\s*\{([\s\S]{0,700})", app)
    ok &= require(bool(render and "_mgRenderQueued" in render.group(1)
                       and "requestAnimationFrame" in render.group(1)),
                  "full renders are coalesced into one animation frame")
    idle = re.search(r"function _mgRenderAllNow\s*\(\)\s*\{([\s\S]{0,1200})", app)
    ok &= require(bool(idle and "requestIdleCallback" in idle.group(1)
                       and "renderDiscovery" in idle.group(1)),
                  "discovery rows are deferred to idle time")
    row = re.search(r"function mgRow\s*\([^)]*\)\s*\{([\s\S]{0,600})", app)
    ok &= require(bool(row and re.search(r"slice\s*\(\s*0\s*,\s*12\s*\)", row.group(1))),
                  "home discovery rows keep a 12-card render cap")
    ok &= require("content-visibility:auto" in css,
                  "off-screen rows retain content-visibility optimization")
    ok &= require("@media (prefers-reduced-motion:reduce)" in css,
                  "reduced-motion preference is respected")
    ok &= require("viewport-fit=cover" in html,
                  "mobile viewport metadata remains present")

    print("RESULT: " + ("PASS" if ok else "FAIL"))
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
