# Gema Tembung Game Implementation Plan

> Arsip rencana awal duel 1v1. Gameplay yang berlaku kini adalah beat 'em up satu pahlawan, tiga wave dan bos di setiap stage. Spesifikasi terkini: [PRD v2](../../PRD.md). Rencana di bawah disimpan sebagai riwayat keputusan awal.

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a playable five-stage local 2D fighting game with four elemental fighters, music, movement and skill SFX, deployed as a static Next.js site on Vercel.

**Architecture:** Next.js renders menus and owns persisted choices. A client-only Phaser scene renders the arena and runs a small deterministic combat model. Web Audio synthesizes original stage music and action sounds so no third-party audio is required.

**Tech Stack:** Next.js App Router, TypeScript, Phaser, Vitest, Web Audio API, CSS.

**Spec:** `docs/PRD.md`

## Global Constraints

- Five story stages in the PRD order; the new tugu-beo variant is the default stage 1 art.
- Four playable characters: Raka, Nala, Bima, Sari; distinct fire, water, earth, lightning specials.
- Static export on Vercel; no server or account.
- Keyboard, gamepad, and touch controls; punch, kick, guard, two specials, ultimate.
- Original local images and procedural audio; no copied game art or music.

## Review Focus

- Button presses during hitstun or cooldown cannot cause duplicate attacks.
- Simultaneous hit/timeout resolution produces a stable winner.
- A fresh browser with no localStorage starts at stage 1.
- Sound starts only after user interaction and can be muted.
- Fight remains usable when the viewport narrows or changes orientation.

---

### Task 1: Project shell and assets

**Files:** `package.json`, `next.config.ts`, `tsconfig.json`, `app/*`, `public/game/*`

**Interfaces:** Shell passes selected mode, fighter and stage to the arena component. Static build must include all media files.

- [ ] Create Next.js project configuration and copy stage and portrait PNGs into `public/game/`.
- [ ] Build responsive menu and fighter/stage selection with keyboard focus.
- [ ] Verify `npm run build` creates static output.

### Task 2: Combat rules

**Files:** `src/game/combat.ts`, `src/game/data.ts`, `src/game/combat.test.ts`

**Interfaces:** `createFight`, `stepFight`, and `act` own HP, meter, rounds, timers, cooldowns and attack events. Phaser consumes snapshots without mutating rules.

- [ ] Write tests for hit damage, guard, cooldown, meter, round end, and stage progression.
- [ ] Run tests to observe the expected failures.
- [ ] Implement rules and fighter/stage data.
- [ ] Run tests green.

### Task 3: Arena and motion

**Files:** `src/game/Arena.ts`, `src/game/FighterView.ts`, `src/components/GameCanvas.tsx`

**Interfaces:** Phaser reads combat snapshots, draws the arena/HUD and emits match result to Next.js.

- [ ] Add Phaser client-only mount and clean unmount.
- [ ] Render the stage backgrounds and four distinct code-drawn fighter silhouettes.
- [ ] Animate walking, jump, crouch, punch, kick, specials, guard, hit and KO; add elemental VFX.
- [ ] Verify a complete match via browser interaction.

### Task 4: Story, controls and audio

**Files:** `src/components/GameApp.tsx`, `src/game/input.ts`, `src/game/audio.ts`, `app/globals.css`

**Interfaces:** UI controls mode and persistence; input maps keyboard/gamepad/touch to combat actions; audio consumes action events and stage/fighter metadata.

- [ ] Wire Story, Versus and Training flows with checkpoints and endings.
- [ ] Add touch and gamepad controls, pause and settings.
- [ ] Add looping original music per stage and distinct SFX for punch, kick, guard, movement and all elemental skills.
- [ ] Verify mode navigation, sound toggle, and save/continue.

### Task 5: Release check

**Files:** `README.md`, optional fixes from checks.

- [ ] Run tests, typecheck, lint and static build.
- [ ] Inspect desktop and mobile layout, verify story completes five stages.
- [ ] Document local run and Vercel deployment; report any remaining limitations accurately.
