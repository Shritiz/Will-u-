# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository status

The repository is a framework-free multi-page birthday website. Pages use the numbered naming convention (`main.html`, `2.html`, `3.html`, and so on), share the unified `styles.css` stylesheet, and adapt between desktop and mobile layouts. The landing page presents a circular photo frame with decorative floral accents and a four-digit dial-pad gate; `2.html` presents an interactive sealed letter that opens to reveal a pre-laid-out typewriter-style message; `3.html` presents a calendar-style countdown whose date is configured in its inline script. Countdown configuration uses explicit year/month/day/time constants and converts the target from IST (Asia/Kolkata, UTC+05:30) to an absolute timestamp so it works correctly for visitors in any timezone.

## Development commands

No build, lint, test, or package-manager commands are configured. This is a browser-native static site; do not assume a framework or install dependencies until the project adds a manifest such as `package.json`.

For the current static-site state, use a local HTTP server from the repository root when browser behavior needs to be checked. For example, if Python is available:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000/` in a browser. Stop the server with `Ctrl-C`.

Once tooling is added, update this section with the exact commands from the project manifest, including the command for running one test or one test file.

## Architecture

The site currently uses `main.html` as the welcome page, `2.html` as the linked second page, and `styles.css` as the shared visual system. When extending the site:

- Keep each user-facing journey step in its own HTML page unless there is a clear reason to introduce a client-side router.
- Keep shared presentation rules in one central CSS file, with responsive behavior defined through media queries so pages remain consistent at desktop and mobile widths.
- Keep page-specific markup and narrowly scoped page-specific styles separate from shared styling; avoid duplicating global rules across HTML files.
- Treat assets such as photos, decorative graphics, and fonts as shared resources with stable relative paths so every page can use the same structure.
- Prefer semantic HTML and progressive enhancement: the core page and navigation should remain usable without JavaScript, adding scripts only for interactions that require them.
- The landing-page gate is configured through the `SECRET_CODE` constant in `main.html`; it must remain a four-character string so codes with leading zeroes work.

## Working assumptions for future changes

Because no framework, dependency manager, or test runner has been selected, choose the simplest browser-native implementation first. Re-check this file and update the commands and architecture notes whenever the project gains build tooling, JavaScript modules, a test suite, or a different page-navigation model.

## Repository-specific guidance files

No `.cursor/rules/`, `.cursorrules`, `.github/copilot-instructions.md`, or `README.md` files were found during initialization.
