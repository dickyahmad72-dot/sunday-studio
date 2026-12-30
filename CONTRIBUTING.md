# Contributing to Sunday Studio

Use a fresh copy of the repository for development. Keep real production folders and browser backups separate. Before publishing changes, inspect the staged diff, especially the generated episode data in `ui/from-agent.js`. The refresh command includes new local episodes even when Git ignores their folders.

## Run the checks

Use Node.js 20+ and Python 3.8+ from the repository root. No package install is needed. Set the PYTHON environment variable if your Python executable has a different name.

```sh
node tests/check.cjs
node tests/timing.cjs
```

The first check runs the data model, templates and actions in a simulated UI. It checks ZIP contents and compares the sample files with the browser exporter. The second compares an Indonesian SRT from the JavaScript and Python exporters, including a silent intro, fractional timing, a scene reorder and validation after a duration change.

## Report a problem

Include the browser and OS, the steps to reproduce the problem, the result you expected and what happened instead. Use a short fictional episode with no personal media. For timing issues include scene durations, cue offsets and the affected SRT timecode.

## Submit a change

Keep a pull request focused on one problem. Add a regression test when possible. For visual changes, open index.html in a clean browser profile and check the editor, a backup and an export. Describe what you verified. Preserve the third-party license notices and avoid adding copyrighted sample media or private project files.
