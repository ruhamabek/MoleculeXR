# Team Onboarding — MoleculeXR

Welcome to the project. This document covers who owns what, how we work together, and the mistakes that cause the most pain in group projects so we can avoid them from day one.

---

## Team & Responsibilities

### Ruhama
**Issues:** #1 Project Setup · #7 Viewer Page Layout  
**Branch:** `feat/project-setup`, `feat/viewer-layout`

You're setting up the foundation the entire team builds on, so your work is the first thing that needs to land on `main`. Get Issue #1 done and merged before anyone else starts writing components. For Issue #7 you're the glue — you assemble the viewer page by pulling in components that Hayat, Gelila, and Jaffer are building, so keep in close contact with them about what props and callbacks their components expect.

---

### Hayat
**Issues:** #2 Molecule Data · #9 Performance  
**Branch:** `feat/molecule-data`, `feat/performance`

You own all the raw materials — the GLB files, thumbnails, and the `data/molecules.ts` registry that everyone else imports. Get the data file and at least a few working models up early so other members aren't blocked waiting for assets. Issue #9 (performance) comes last — only start it once Issues #3 and #4 are functionally working, since you'll be optimizing code that needs to exist first.

---

### Gelila
**Issues:** #4 Molecule Library UI · #5 Atom Inspector · #8 Design System  
**Branch:** `feat/molecule-library`, `feat/atom-inspector`, `feat/design-system`

You have the most UI surface area on the team. Start with Issue #8 (design system) and get the shared Tailwind tokens and base components in place first — that way your own work on Issues #4 and #5 and everyone else's UI work stays visually consistent. The atom inspector (Issue #5) depends on a callback from Jaffer's 3D viewer, so align with him early on the `onAtomSelect` interface before either of you writes the wiring.

---

### Jaffer
**Issues:** #3 3D Viewer · #6 AR Integration  
**Branch:** `feat/3d-viewer`, `feat/ar-integration`

You own the two most technically complex issues. The 3D viewer is the core of the app — everything else wraps around it. Define and document the `onAtomSelect(atomName: string)` callback interface early so Gelila can build the inspector against it without waiting for your implementation. AR (Issue #6) depends on having working GLB files from Hayat, so coordinate on model format and scale early to avoid surprises when you hook up `model-viewer`.

---

### Eden
**Issues:** #11 Educational Content · #12 Onboarding · #10 QA & Deploy (lead)  
**Branch:** `feat/molecule-info`, `feat/onboarding`, `feat/testing-deployment`

You own everything that makes the app feel finished and approachable. Issues #11 and #12 can be worked on mostly independently — you just need the `data/molecules.ts` structure from Hayat before you can fill in the descriptions and fun facts. As lead on Issue #10, you're responsible for coordinating the final QA pass, which means chasing the rest of the team to sign off on the manual checklist before the Vercel deploy goes live.

---

## Git Workflow

Every person works on their own branch and never commits directly to `main`.

```
main
 └── feat/project-setup       ← Ruhama
 └── feat/molecule-data        ← Hayat
 └── feat/3d-viewer            ← Jaffer
 └── feat/molecule-library     ← Gelila
 ...
```

The flow for every piece of work:

```bash
# 1. Make sure your local main is up to date before you branch
git checkout main
git pull origin main

# 2. Create your branch
git checkout -b feat/your-branch-name

# 3. Work, commit often with clear messages
git add .
git commit -m "feat: add MoleculeCard component with thumbnail and formula"

# 4. Before opening a PR, pull main into your branch to catch conflicts early
git pull origin main

# 5. Push and open a PR on GitHub
git push origin feat/your-branch-name
```

PRs require at least one other team member to review before merging. Tag whoever is most affected by your change.

---

## Common Mistakes — Read This

These are the things that derail group projects. All of them are avoidable.

### 1. Working directly on `main`
Never commit to `main` directly. If you push broken code to `main` everyone's work breaks immediately. All work goes on a feature branch and comes in through a PR.

### 2. Not pulling `main` before starting work
If you branch off a stale `main`, you're missing changes your teammates already merged. Always run `git pull origin main` before creating a new branch or opening a PR. The longer you wait, the bigger the merge conflict when you eventually sync.

### 3. Giant PRs
A PR with 30 changed files is hard to review and almost impossible to merge cleanly. Commit and push to your branch regularly. Open the PR early (even as a draft) so teammates can see what you're doing before it's finished.

### 4. Editing shared files without telling anyone
The files most likely to cause conflicts are:
- `data/molecules.ts` — Hayat owns this; Eden (Issue #11) adds description and funFact fields via a PR that Hayat reviews
- `types/molecule.ts` — Ruhama owns this, changes affect everyone
- `app/page.tsx` and `app/layout.tsx` — coordinate before touching
- `app/globals.css` — Gelila owns this (Tailwind v4 design tokens; there is no `tailwind.config.ts`)

If you need a change to a file you don't own, message the owner first. Don't just edit it and open a PR.

### 5. Vague commit messages
`git commit -m "fix"` or `git commit -m "stuff"` tells no one anything. Use this format:

```
feat: add CategoryFilter component
fix: correct atom click raycasting offset on mobile
chore: compress benzene GLB from 4MB to 1.2MB
```

### 6. Ignoring lint and build errors before pushing
Run `npm run lint` and `npm run build` locally before pushing. GitHub Actions will block your PR if either fails, and fixing it after the fact wastes everyone's time.

```bash
npm run lint      # check for errors
npm run format    # auto-fix formatting
npm run build     # confirm it builds cleanly
```

### 7. Not communicating when you're blocked
If you're waiting on someone else's work (e.g. Gelila waiting on Jaffer's `onAtomSelect` callback), say so immediately. Don't sit blocked for two days without mentioning it. Either the other person unblocks you fast, or you find a way to mock the dependency and move forward.

### 8. Merge conflicts you don't understand
If you get a merge conflict and you're not sure what to keep, **do not guess**. Message the person whose code you're conflicting with and resolve it together. Blindly accepting or rejecting changes without understanding them breaks things silently.

---

## Communication

- Coordinate **interface decisions** (props, callbacks, data shapes) before writing implementations — a 5-minute message saves a 2-hour rewrite
- If you change a type in `types/molecule.ts`, notify the whole team immediately
- Use PR descriptions to explain *what* you built and *how to test it*, not just what files you changed
- Tag the relevant person in your PR for review — don't leave it sitting unreviewed

---

## Quick Reference

| Person | Branches | Key dependency |
|---|---|---|
| Ruhama | `feat/project-setup` · `feat/viewer-layout` | Unblocks everyone — merge Issue #1 first |
| Hayat | `feat/molecule-data` · `feat/performance` | GLB assets unblock Jaffer and Gelila |
| Gelila | `feat/molecule-library` · `feat/atom-inspector` · `feat/design-system` | Needs `onAtomSelect` interface from Jaffer |
| Jaffer | `feat/3d-viewer` · `feat/ar-integration` | Needs GLB files from Hayat |
| Eden | `feat/molecule-info` · `feat/onboarding` · `feat/testing-deployment` | Needs `data/molecules.ts` structure from Hayat |
