# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository status

The repository is now a framework-free PAIGAAM single-page birthday-surprise experience. `index.html` loads the seven recipient-facing stages through `app.js`; `creator.html` provides the creator-facing editor; `config.js` owns defaults, merging, and localStorage persistence; `styles.css` owns the shared pastel stationery presentation. Legacy `main.html`, `2.html`, and `3.html` remain as earlier standalone pages but are not part of the new `index.html` journey. Countdown configuration in the new experience uses the creator's birthday date/time as IST (UTC+05:30).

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
