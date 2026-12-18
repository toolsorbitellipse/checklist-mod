# tiba-web-checklist

A Claude Code mod that keeps a side pane open with the contents of a
checklist JSON file, auto-refreshing as the file changes. Shows overall
progress with a bar, lets you expand per-item examples, and scrolls
vertically when the list is long.

## Install

```
/plugin install tiba-web-checklist --marketplace toolsorbitellipse/checklist-mod
```

## Use

- `/checklist` opens the pane.
- Edit the checklist JSON file on disk (mark items `"done": true`) and the
  pane updates within a few seconds.
