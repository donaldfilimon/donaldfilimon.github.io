<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# AGENTS.md

Local path: `~/dev/active/donaldfilimoncom`. Remote: `donaldfilimon/donaldfilimon.github.io`. This file is canonical for the repository. `CLAUDE.md` points here (`tests/instructions.test.ts` fails if it grows past the pointer form). Keep the Next.js agent-rules block at the top of `AGENTS.md`; `next dev` re-adds it.

## What this is

Donald Filimon's personal site. Next.js 16 (App Router, React Compiler on) + React 19 + Bun 1.4 + Tailwind v4 + shadcn, statically exported to `docs/` for GitHub Pages. No deployed server runtime; TFJS is loaded only by the consent-gated project ranker.

Pages target: https://donaldfilimon.github.io/; intended custom domain: https://donaldfilimon.com. Verify domain ownership and DNS before any cutover; README's registrar notes are historical, not live status.

## Commands

```bash
bun run dev                  # Next dev on port 4173; script does not restrict hostname
bun run check                # typecheck → lint → sync:projects:check → build → bun test → scripts/check-docs.ts
bun run typecheck            # tsc --noEmit
bun run lint                 # eslint (flat config; no Biome, no Prettier, no format script)
bun run build                # next build → out/, then scripts/publish-docs.ts wipes and rewrites docs/ (+ CNAME, .nojekyll)
bun test                     # bun:test runner
bun test tests/portfolio.test.ts          # one file
bun test -t "atlas search and filters"    # one test by name
bun run sync:projects        # regenerate content/project-catalog.generated.json from the registry
bun run sync:projects:check  # verify the committed catalog matches the registry (part of check; fix a failure with sync:projects)
bun scripts/check-docs.ts    # standalone docs/ guard
bun scripts/export-identity.ts          # rewrite content/identity.generated.json from content/shared-identity.ts (--check verifies)
```

`bun run build` deletes and recreates `docs/`. Preserve existing artifact edits before running it; include regenerated `docs/` in an authorized release commit. Pages uploads that directory and runs only an artifact guard, not app builds/tests. For guide-only edits, `git diff --check` and the read-only `bun scripts/check-docs.ts` avoid export churn.

**The catalog registry is vendored.** `content/registry/projects.toml` is a publication-only snapshot of the former sibling `project-registry` (retired; its full history is `~/at-risk-bundles/2026-09-28-archives/exp__project-registry.bundle`, so `--registry` needs a restored checkout), keeping only the fields `scripts/sync-project-catalog.ts` reads: published projects carry `display_name`, `project_kind`, `lifecycle`, `ownership`, `ecosystems`, excluded projects only `stable_id`. This repo is public, so never paste the full registry here (it carries absolute paths and `export_policy = "private_only"`). To add a project, add its `[[projects]]` entry and its publication decision together, then `bun run sync:projects`; `--registry <path>` still overrides the default.

Never restore Star Space branding, the `/star-space-portfolio/` redirect, or the CDN-React resume app (`scripts/check-docs.ts` and the workflow guard this).

## Architecture

Routes are `/` (`app/page.tsx`), the 404 page, `robots.txt`, and `sitemap.xml`; everything else is an in-page anchor (`#work`, `#atlas`, `#services`, `#practice`, `#contact`). `app/layout.tsx` emits Person JSON-LD.

- `app/` — App Router, `output: "export"` + `trailingSlash: true` + unoptimized images in `next.config.ts`.
- `content/site.ts` — name, links, nav, and the editorial copy for featured projects. Nav hrefs must keep the leading `/` because `docs/404.html` is checked for root-qualified anchors.
- `content/shared-identity.ts` — the identity fields that were byte-identical with `sites/content/site.ts` `profile` on 2026-09-21; `site` spreads it. `content/identity.generated.json` is its committed snapshot (`tests/shared-identity.test.ts` fails when stale); `sites/content/identity.test.ts` compares `sites/content/identity.generated.json` against that file byte for byte. Neither site imports the other at build time. Change a shared field here, re-export, copy the snapshot to `sites/content/identity.generated.json`, then update `sites/content/site.ts`.
- `components/ui/` — shadcn primitives (`components.json` pins the `radix-nova` style). `components/site/` — page chrome, `project-atlas.tsx`, `personalized-work.tsx`, plus the componentized TSX homepage pieces: `hero-scene.tsx` (local Canvas 2D graph, no network), `system-showcase.tsx` (interactive featured-project list and schematics), `page-index.tsx` (local page search over `lib/page-index.ts`), `ask-page.tsx` + lazily loaded `local-assistant.tsx` (Vercel AI SDK `useChat` with a local `ChatTransport`, no network), and `copy-email.tsx`.
- `lib/page-index.ts` — deterministic 1024-dimension hashed word/trigram cosine index used by `PageIndex`; it runs entirely in the tab and must stay network-free. `lib/structured-data.ts` — JSON-LD `@graph` (WebSite, ProfilePage, Person, ItemList) used by `app/layout.tsx`. `app/layout.tsx` owns SEO metadata, Open Graph/Twitter images (`public/og.png`), icons, `public/site.webmanifest`, and fonts (Sora, Manrope, JetBrains Mono via `next/font`).
- `docs/` — published artifact, committed. `tsconfig.json` and `eslint.config.mjs` both exclude `docs/` and `out/`.
- `scripts/build-id.ts` hashes sorted entries under `app/`, `components/`, `content/`, `lib/`, `public/`, `scripts/` plus `next.config.ts`, `postcss.config.mjs`, `tsconfig.json`, `package.json`, `bun.lock` — not Git HEAD, mtimes, or generated output. Extend `sourceDirectories`/`buildFiles` for new build inputs; preserve reproducible exports (`tests/build-reproducibility.test.ts`).
- `public/CNAME` is `donaldfilimon.com`. Do not enable the Pages custom domain via API until that name resolves to GitHub Pages IPs. Do not attach the domain to the unrelated Vercel project `model-context-protocol-mcp-with-next-js`.

### Project catalog pipeline (registry → atlas)

1. `scripts/sync-project-catalog.ts` parses the vendored TOML registry (`content/registry/projects.toml` by default; `--registry <path>` overrides) with `Bun.TOML.parse`.
2. Every registry project must have an explicit `decision(...)` in `content/project-publication.ts` (the publication allowlist, including `approvedLinks`); a registry project without a decision, or a decision without a registry project, fails the sync.
3. A privacy scrub rejects absolute home paths, `file://`, worktree/branch/dirty metadata, and credential-shaped strings before anything is written.
4. Output is the sorted, committed `content/project-catalog.generated.json`.
5. `content/project-catalog.ts` joins generated records with `content/site.ts` copy, rejects any link not in `approvedLinks`, and calls `assertProjectCatalog()` **at module import**, which requires exactly 8 featured projects. A bad catalog crashes the build, not a test.
6. `app/page.tsx` renders `PersonalizedWork` and `ProjectAtlas` from `projectCatalog`.

### Personalized ranking (client-only)

`lib/project-personalization.ts` owns feature/ranking math and the signal bus; `components/site/personalized-work.tsx` owns consent-gated TFJS loading/training. Weights persist to IndexedDB and UI state to `localStorage`. Preserve dynamic loading and the no-egress contract. `tests/personalization.test.ts` checks component source for top-level TFJS and network APIs; this is not a runtime network audit. Atlas link clicks reach the ranker through the `CustomEvent` bus.

### `scripts/check-docs.ts`

Asserts `docs/index.html`, `docs/404.html`, and `docs/CNAME` exist; index has no Star Space or `location.replace` residue, contains the `work`/`contact`/`services` section ids and the Land O' Lakes, Florida location (not Ocala); 404 has root-qualified nav anchors; CNAME is exactly `donaldfilimon.com`. `.github/workflows/deploy.yml` runs this same script (`bun scripts/check-docs.ts`) before uploading, so the script is the only copy of the guard.

## `sites/` (OpenAI Sites portfolio)

`sites/` is a second, independent site: the Vinext (Vite + Next-compatible) + React 19 + base-ui/shadcn portfolio for OpenAI Sites / Cloudflare Workers, formerly the private repository `donaldfilimon/donald-filimon-sites`, folded in with its full history by `git subtree add --prefix=sites` on 2026-09-28. `sites/AGENTS.md` is canonical inside it.

- **Separate toolchain.** It is an npm project (`sites/package-lock.json`), not bun, and shares no build, dependency or output with the root site. Run its gate from `sites/`: `npm ci`, then `npm run check` (`lint && test && build`; lint ignores `components/ui/**`, `components/blocks/**`, `app/blocks/**`, so green lint covers less than it looks).
- **Fenced out of the root gate.** `tsconfig.json` `exclude`, the eslint `globalIgnores`, `bunfig.toml` (`[test] root = "tests"`; without it `bun test` also collects the Vitest files under `sites/`) and `@source not "../sites"` in `app/globals.css` (Tailwind v4 otherwise scans every tracked file) keep it out of `bun run check`. `scripts/build-id.ts` does not hash `sites/`, and nothing in it reaches `docs/`. Keep all four exclusions when adding root tooling that walks the tree.
- **CI.** `.github/workflows/sites-check.yml` runs its gate on the same self-hosted runner for pushes to `main` and same-repo PRs that touch `sites/**`, and for manual dispatches. GitHub ignores workflows under `sites/.github/`, so do not recreate one there.
- **This repository is public.** `sites/` came from a private repository, and everything in it, history included, is published with this one. Never commit `.env*`, `.dev.vars`, Wrangler account or zone ids, tokens, or the untracked local `sites/.design-sync/config.json` under `sites/`. `sites/.openai/hosting.json` is tracked with its `project_id` blanked in this public repo; keep it blank and do not carry the parent site's hosting/project settings into `sites/`.

## Pages

Keep Pages on **GitHub Actions** (`build_type: workflow`), not a `gh-pages` branch. `.github/workflows/deploy.yml` publishes on `main` pushes or manual dispatch; neither is authorization to skip the local gate. The job runs on the macOS arm64 self-hosted runner labelled `donaldfilimon.github.io` (needs `brew install gnu-tar`); see `.github/SelfHostedRunner.md`.

<!-- machine-git-policy -->
## Git workflow (machine policy, 2026-08-27)

Work on the default branch in this canonical checkout. Do not create
branches or worktrees by default; they are for tasks that genuinely need
isolation, or when Donald asks. Any worktree or topic branch created here
must be merged back into this checkout's default branch, the worktree
removed, and the branch deleted, before pushing and before the task is
called done. Full policy: `~/.claude/CLAUDE.md` (*Git discipline*).
<!-- /machine-git-policy -->
