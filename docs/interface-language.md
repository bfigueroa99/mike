# Interface language

This fork is translating Mike's interface into Spanish (Chile). The work is
split into steps, `UI-ES-A` to `UI-ES-L` in
[`docs/loop/BACKLOG.md`](loop/BACKLOG.md), which together cover every screen of
the web app and the Word add-in. This note is the contract those steps follow:
the mechanism, how the translation lives alongside upstream, what stays in
English, and the rule every step meets. Until a step lands, its screens stay in
English.

## Mechanism

No new dependency. `next-intl`, `react-i18next` and Lingui were weighed and
left out: each needs a provider or a compiler plugin in both the Next.js app
and the add-in's webpack build, and `AGENTS.md` asks for no new UI dependency
when a small shared helper can do the job.

- **One helper, in `@mike/client`.** `packages/client/src/i18n/` exports
  `t(source, values?)`. Both the web app and the Word add-in import it from
  `@mike/client`, so a string shared by both is translated once.
- **The key is the English text.** Code keeps the English sentence it has
  today and wraps it: `"Upload files"` becomes `t("Upload files")`. The Spanish
  lives in a catalog, `packages/client/src/i18n/es.ts`, a plain object from
  English to Spanish. There are no invented message ids to keep in sync.
- **Placeholders and plurals.** Values go in braces: `t("Shared with
  {name}", { name })`. A plural passes `count` and both English forms:
  `t.plural(count, { one: "{count} file", other: "{count} files" })`, chosen
  with `Intl.PluralRules`; the catalog entry is keyed by the `other` form.
- **The language is per deployment.** `NEXT_PUBLIC_UI_LANGUAGE` (web) and
  `REACT_APP_UI_LANGUAGE` (add-in) are read at build time, so server and client
  components agree with no context provider. This fork defaults to `es`; `en`
  returns the source text unchanged. A per-user switch is not part of this plan:
  it would need a user setting and a provider, and is a decision for the owner.
- **A missing entry falls back to English.** `t()` never throws and never
  shows a key.
- **The document follows the language.** `<html lang>` and the add-in's root
  take it from the same setting. Dates, numbers and relative times go through
  `Intl` with the matching locale (`es-CL`) from one helper instead of
  `toLocaleString()` with no locale.
- **The gate checks the catalog.** A Vitest test next to the helper reads the
  sources of `frontend/src`, `word-addin/src` and `packages/ui/src`, collects
  every literal passed to `t()` and `t.plural()`, and fails when one has no
  Spanish entry or when an entry is no longer used. Step `UI-ES-L` adds the
  check that a screen already translated gets no new unwrapped English text.

## Living with upstream

The fork merges `open-legal-products/mike` `main` into `dev` (as in #3). The
mechanism is chosen so that a merge keeps working and the conflicts it does
cause are small and visible:

- **English stays in the code**, so a wrapped string differs from upstream only
  on its own line, and the Spanish sits in files upstream does not have
  (`packages/client/src/i18n/`).
- **When upstream changes a wrapped string**, the merge conflicts on that line.
  Keep upstream's line and wrap its new text again. The catalog test then fails
  twice: the new English text has no Spanish entry, and the old entry is
  unused. Translating the new text fixes both, so a changed sentence cannot
  silently fall back to English or leave a stale entry behind.
- **A new upstream screen** arrives unwrapped and shows English until a later
  step wraps it. Nothing breaks.
- **Tests follow what the person sees.** Unit and browser tests that find an
  element by its text are updated to the Spanish text in the same step that
  translates it. A test is never skipped, deleted or loosened for a
  translation. Where upstream changes one of those tests, the merge conflicts
  on that line and is resolved the same way.
- **Upstream sync goes in its own pull request**, never mixed with a
  translation step, so a reviewer can tell a conflict resolution from a new
  translation.

## What stays in English

- Code, comments, identifiers, logs, commit messages, pull requests and the
  product documentation in `docs/`.
- Diagnostic identity: Sentry labels, error kinds and operation names
  (`AGENTS.md`, "Diagnostic identity").
- API error bodies and backend exception text. The interface never shows them
  raw; the sentence the person reads comes from the client's error table, and
  that table is translated (`UI-ES-I`).
- What the model reads: system prompts, tool names and tool descriptions. The
  language of the assistant's answers is the separate *Response language*
  setting (`docs/chile-legal-research.md`).
- Names: Mike, Microsoft Word, Google Drive, Gmail, model and provider names,
  connector names, file formats and keyboard keys.
- Content: the person's documents, chats, projects and templates, and the text
  of legal sources (already in Spanish when it is Chilean).

## The rule every step meets

A step names the folders it covers, and it is done when:

1. Every text the person sees or hears in those folders goes through `t()`
   with a Spanish entry: visible text, `aria-label`, `title`, `alt`,
   placeholders, toasts, confirmation and empty states, loading text and page
   titles.
2. No behavior changes: a translated button does the same thing, and only
   display text changes, never a value sent to the backend or stored.
3. Every test that looked for an English text in those screens looks for the
   Spanish one, and still passes.
4. The Playwright specs that cover those screens pass in Spanish, or the step
   says which ones could not run and why.
5. Screenshots at desktop and narrow widths show the longer Spanish text
   wrapping without clipping or overlap (`docs/design-system.md`, "Fit content
   before making a card compact"), and loading states match.
