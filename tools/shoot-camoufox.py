#!/usr/bin/env python3
"""Shoot NusaStat screenshots with Camoufox from shots.json (full page).
Usage: shoot-camoufox.py [--probe] [--only PREFIX]
  --probe writes half-width drafts to /tmp/natstat-probe/ for a quick look.
  full run writes screenshots/ in the entry dir.
Server must be running (node tools/serve.ts --port PORT, default 8091 via NATSTAT_PORT).
Unlike tools/shoot.ts (Hatch Chromium, blocked by loopback checks), Camoufox
reaches the local server. Each shot resizes the viewport to the page's full
scrollHeight first, so no chart is cut at the bottom edge.
"""
import json
import os
import sys
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent.parent
PORT = int(os.environ.get("NATSTAT_PORT", "8091"))
PROBE = "--probe" in sys.argv
ONLY = next((a.split("=", 1)[1] for a in sys.argv if a.startswith("--only=")), None)

shots = json.loads((HERE / "shots.json").read_text())
if ONLY:
    shots = [s for s in shots if s["file"].startswith(ONLY)]
out_dir = Path("/tmp/natstat-probe") if PROBE else HERE / "screenshots"
out_dir.mkdir(parents=True, exist_ok=True)

from camoufox.sync_api import Camoufox

with Camoufox(headless=True) as browser:
    for s in shots:
        w, h = s["viewport"]["width"], s["viewport"]["height"]
        if PROBE:
            w //= 2
        page = browser.new_page(viewport={"width": w, "height": h})
        page.goto(f"http://127.0.0.1:{PORT}/{s['path']}")
        try:
            page.wait_for_function("window.__shotReady === true", timeout=15000)
        except Exception:
            time.sleep(2)
        # Full page: grow the viewport to the content height, then capture.
        # A shot with "full": false keeps its viewport height (a long table
        # running off the bottom is expected, and a full-page capture of it
        # would break the dossier's 256 KiB per-screenshot cap).
        full_h = h
        if s.get("full", True):
            full_h = page.evaluate("Math.max(document.documentElement.scrollHeight, document.body.scrollHeight)")
        if full_h > h:
            page.set_viewport_size({"width": w, "height": full_h})
            time.sleep(0.3)
        page.screenshot(path=str(out_dir / s["file"]))
        print("shot", s["file"], f"{w}x{full_h}")
        page.close()
print("done ->", out_dir)
