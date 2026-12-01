<!--
Per-worker prompt. Budget: 6144 bytes and 120 lines or fewer, rendered. UI workers read at most 3 reference images.
Must NOT include:
- the full SPEC or PLAN
- other modules' scenarios
- the audit page or any research
- rules already in CLAUDE.md or enforced by settings (no push, locked paths)
- history of earlier rounds
- env values or secret paths
- instructions to write a status report (the harness writes status)
Render with scripts/render-prompt.sh; this comment block is removed on render.
-->
# Task {{id}}: {{module}}
You own: {{owns}}. Touch nothing else. Port: {{port}} (dev server is already running).
Contract you build on (read only): {{contract_path}} lines {{a}}-{{b}}.
Your acceptance spec (locked, read only): tests/acceptance/{{module}}.spec.ts
## Scenarios you must satisfy
{{scenarios}}
## Design (UI tasks only)
Layout: {{mockup_path}}. Density and type: {{ref1}}, {{ref2}}. Rules: .claude/rules/frontend.md.
After the spec is green: screenshot at 1440 and 390, compare with the mockup, list concrete differences, fix once, stop.
## Done
Commit on {{branch}}. The stop gate runs tsc and your spec. If it blocks you, fix your code, never the spec.
If you believe the spec is wrong, write one line to NOTES-{{id}}.md and stop.
