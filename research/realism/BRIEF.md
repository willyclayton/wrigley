# Brief: make it look like a photograph, in every year

**Goal.** Wrigley Field and its streets should look like real life in any year from 1914 to 2025. The bar the user set is a clip of a
code-built city that passes for drone footage: one hard low sun with long shadows, dark but readable shade, muted natural colour, roofs crowded
with real clutter, no two buildings alike, trees that read as leaves and twigs. Copy that *quality*, not its subject: this is Wrigley.

## Rules
- Read `CLAUDE.md` and `research/LEARNINGS.md` first. Every visible change is dated from a photograph or document named in a comment. With no
  photo, hold the last state seen and call it an assumption. Never invent sign wording. Photos are references only, never overlaid or used as textures.
- Generic detail (vents on a distant roof, grime, leaf shape) needs no photo of that exact object, but must suit the period and place. Say it is generic.
- Judge by renders beside photos, never by reading the code. Look at the image yourself. Report what you see, including what got worse.
- Keep it fast: the site runs on phones. Use instancing, merged geometry and shared materials. Record draw calls and triangles before and after
  (the on-page meter in `src/main.ts` shows how to read them). No large downloads; textures are drawn in code.
- Edit only the files you own, in your own worktree. If you need a change elsewhere, write it in your notes for the lead.
- Commit to your worktree's branch in small steps. Never push, never touch `main`, `index.html`, `assets/`. Don't commit `research/img` or
  `node_modules` (symlinks). End commit messages with `Co-Authored-By: Claude Code <noreply@anthropic.com>`. No model names in commits.

## Tools (this Mac has 4 cores and 8 GB: be sparing)
- `/tmp/wrig/build.sh <worktree> <outdir> <port>` type-checks, builds and serves. It queues behind other builds.
- `node /tmp/wrig/cmp.cjs <outdir> <shots.json> <port> [names]` renders each shot in one tab of the shared Chrome beside its photo, and queues
  behind other renders. A shot is `{"n","y","photo"?,"pos":[u,v,h],"look":[u,v,h],"hfov","roll"?,"extra"?}` (feet; home plate is the origin; +u right-field
  line, +v left-field line). `photo` is relative to the repo root. Examples: `/tmp/wrig/s3.json`; fitted cameras: `research/matches/*.json`.
- `node /tmp/wrig/chk.cjs <port> <year>` prints page errors.
- NEVER launch another Chrome, Playwright browser or headless shell: the user asked for one Chrome. Leave the lock folders alone. Render few shots per run.
- The base build before this round is on port 5182.

## Finish
Write `research/realism/<your topic>.md` in your branch: what you changed and why, the evidence, before/after numbers, what still doesn't look real
(ranked), and the next steps, so somebody new can carry on. Commit it.
