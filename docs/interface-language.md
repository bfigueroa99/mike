# Interface language

This fork is translating Mike's interface into Spanish (Chile). The work is
split into steps, `UI-ES-A` to `UI-ES-L` in
[`docs/loop/BACKLOG.md`](loop/BACKLOG.md), which together cover every screen of
the web app, the Word add-in and the desktop shell. This note is the contract those steps follow:
the mechanism, how the translation lives alongside upstream, what stays in
English, and the rule every step meets. The web app, the desktop shell, the
texts the backend writes for a person and the controls in `packages/ui` are
translated; the sentences of `packages/client` and the Word add-in follow in
the rest of `UI-ES-K` and stay in English until then.

## Mechanism

No new dependency. `next-intl`, `react-i18next` and Lingui were weighed and
left out: each needs a provider or a compiler plugin in both the Next.js app
and the add-in's webpack build, and `AGENTS.md` asks for no new UI dependency
when a small shared helper can do the job.

- **One translator, two catalogs.** `createTranslator(language, catalog)`
  lives in `packages/client/src/i18n/translator.ts` and reads no environment.
  Beside it, `index.ts` builds the `t` of the packages and the Word add-in,
  exported by `@mike/client`, with the catalog in `es.ts` there. The web app
  builds its own `t` in `frontend/src/app/lib/i18n/` with a larger catalog that
  the task pane's bundle does not carry; its screens import `t` from
  `@/app/lib/i18n`. A text both catalogs hold says the same in both, and a test
  names the few that differ.
- **The key is the English text.** Code keeps the English sentence it has
  today and wraps it: `"Upload files"` becomes `t("Upload files")`. The Spanish
  lives in a catalog, `es.ts`, a plain object from English to Spanish. There are no invented message ids to keep in sync.
  When one English word needs two Spanish ones ("To" is "Para" in an email and
  "Hasta" in a date range), the later use takes a more specific English text,
  such as "End date", which `en` deployments then show too.
- **Placeholders and plurals.** Values go in braces: `t("Shared with
  {name}", { name })`. A plural passes `count` and both English forms:
  `t.plural(count, { one: "{count} file", other: "{count} files" })`, chosen
  with `Intl.PluralRules`; the catalog entry is keyed by the English `other`
  form and holds the Spanish forms, `{ one: "{count} archivo", other:
  "{count} archivos" }`.
- **Only literals.** `t()` takes a string literal, never a variable: a list of
  labels wraps each literal where it is defined (`label: t("Projects")`),
  which works because the language is fixed for the whole build. The catalog
  test fails on a call whose argument is not a literal.
- **The language is per deployment.** The web app reads
  `NEXT_PUBLIC_UI_LANGUAGE`, which Next.js inlines at build time, so server and
  client components agree with no context provider. The add-in reads
  `REACT_APP_UI_LANGUAGE`, listed in the `EnvironmentPlugin` of
  `word-addin/webpack.config.js` (only listed variables reach its bundle).
  The backend reads `UI_LANGUAGE` for what a person reads straight from it, with
  no interface in between: the headings, labels and names of the files it
  exports, and the page that closes a connector's authorization window
  (`backend/src/lib/uiLanguage.ts`). Set the three to the same value.
  The web app's and the add-in's images take theirs as a build argument;
  Compose passes `UI_LANGUAGE` to the web app's.
  The Electron shell in `desktop/` reads the same `UI_LANGUAGE` when it starts
  and passes it to the local backend; its texts are in `desktop/src/i18n.js`,
  checked by `desktop/src/i18n.test.js` (`npm test --prefix desktop`). This fork defaults to `es`; `en`
  returns the source text unchanged. A per-user switch is not part of this plan:
  it would need a user setting and a provider, and is a decision for the owner.
- **A missing entry falls back to English.** `t()` never throws and never
  shows a key.
- **The document follows the language.** `<html lang>` and the add-in's root
  take it from the same setting. Dates, numbers and relative times go through
  `Intl` with the matching locale (`es-CL`) from one helper instead of
  `toLocaleString()` with no locale.
- **The gate checks the catalog.** A Vitest test next to the helper reads the
  sources of `frontend/src`, `packages/` and `word-addin/src`, collects
  every literal passed to `t()` and `t.plural()`, and fails when one has no
  Spanish entry or when an entry is no longer used. `untranslated.test.ts`,
  beside it, reads the sources of the web app and `packages/ui` the other way round: it fails on any
  letter in the places where a text is always shown (JSX text, a label, a title,
  a placeholder) and, anywhere else, on a string that reads like English, and it
  holds the lists of what is right to leave: names that are the same in every
  language, and stored or diagnostic texts nobody reads as they are. It does not
  see a single lowercase word outside those places. The add-in and
  `packages/client` join it in `UI-ES-L2`.

## Living with upstream

The fork merges `open-legal-products/mike` `main` into `dev` (as in #3). The
mechanism is chosen so that a merge keeps working and the conflicts it does
cause are small and visible:

- **English stays in the code**, so a wrapped string differs from upstream on
  its own line plus one `import { t }` per file (and any line a formatter
  rewraps), and the Spanish sits in files upstream does not have
  (`frontend/src/app/lib/i18n/es.ts`, `packages/client/src/i18n/es.ts`).
- **When upstream changes a wrapped string**, the merge conflicts on that line.
  Keep upstream's line and wrap its new text again. The catalog test then fails
  twice: the new English text has no Spanish entry, and the old entry is
  unused. Translating the new text fixes both, so a changed sentence cannot
  silently fall back to English or leave a stale entry behind.
- **A new upstream screen** arrives unwrapped. In the web app,
  `untranslated.test.ts` fails the gate on the merge pull request and names each
  new English text, which that pull request wraps and translates:
  the failure is the point, so English cannot slip in unnoticed.
- **Tests follow what the person sees.** Unit and browser tests that find an
  element by its text are updated to the Spanish text in the same step that
  translates it. A test is never skipped, deleted or loosened for a
  translation. Where upstream changes one of those tests, the merge conflicts
  on that line and is resolved the same way. A new upstream test that looks
  for English text fails, because the tests run in Spanish; the merge pull
  request updates it to the Spanish text.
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
- Stored values. A default the backend stores (such as the name "Untitled
  document") stays as stored, because rule 2 below forbids changing stored
  data; the interface translates it when it shows it
  (`frontend/src/app/lib/storedNames.ts`).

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
5. Screenshots, checked by eye and named in the loop entry, at desktop and narrow widths show the longer Spanish text
   wrapping without clipping or overlap (`docs/design-system.md`, "Fit content
   before making a card compact"), and loading states match.
