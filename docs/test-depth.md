# Test Depth: Mutation Testing and the SSE Load Harness

Two tools that go a level deeper than the regular vitest suite. Neither
gates merges today: both are local/on-demand — see "What gates merges?" at
the bottom.

## Mutation testing (backend security libs)

Line coverage tells you a test *executed* a line; it says nothing about
whether any test would fail if that line's behavior changed. Mutation
testing closes that gap: [Stryker](https://stryker-mutator.io/) makes
hundreds of small, deliberate bugs ("mutants" — flip a `===` to `!==`,
delete an early `return`, weaken a regex) and re-runs the suite for each
one. A mutant the suite fails on is "killed"; a mutant the suite passes on
"survived" — a real behavior change no test noticed.

We run it only on the security-critical libs, where a hollow test is
dangerous (scope in `backend/stryker.config.json`):

- `src/lib/access.ts` — project/document sharing access checks
- `src/lib/downloadTokens.ts` — HMAC-signed download tokens
- `src/modules/chat/engine/citations.ts` — citation extraction (what the model may
  cite from which document)
- `src/modules/chat/engine/verifyCitations.ts` — quote-against-source verification
  (the "verified" badge)
- `src/lib/privateIp.ts` — the SSRF private/reserved-IP guard for
  server-side connector fetches

### Running it

```bash
cd backend
npm ci
npm run test:mutation
```

Took 12 min 39 s on 2026-12-22 in a cloud session (4 runners; the
initial test run alone is about 4 minutes). The **Mutation testing**
workflow can be dispatched from the Actions tab and runs itself monthly
as a drift check. It is **not** a PR gate.

The run is `inPlace`: Stryker mutates the files where they are and puts
the originals back when it ends (from `backend/.stryker-tmp/backup-*`).
`npm run test:mutation` refuses to start while `backend/src` has
uncommitted changes (`pretest:mutation`), so a restore cannot overwrite
work. Do not edit `backend/` while it runs, and if a run is killed, check
`git status` before anything else.

### Vitest 5 (blocked 2026-09-11, working again 2026-12-22)

From 2026-09-11 (#455, vitest 5) to 2026-12-22, `npm run test:mutation`
could not produce a real score: `@stryker-mutator/vitest-runner` 10.0 and
10.1 read back no test results from vitest 5, so every mutant scored
"survived" and the total was **0.00**. `@stryker-mutator/*` **10.2.0**
(released 2026-12-18) reads them back. Its `peerDependencies` still say
`vitest >=2`, as 10.1.1 did, so the support is measured, not declared:
pinned to exactly 10.2.0 in `backend/package.json` and `backend/bun.lock`
(`src/__tests__/mutationHarnessPin.test.ts` fails on a range or a drifted
lockfile), and re-measure before bumping. The 10.2.0 lockfile also moves
Stryker's own `@babel/*` dependencies, and with them the `@babel/parser`
and `@babel/types` the regular suite uses, from 8.0.x to 8.1.x. Three settings in `backend/stryker.config.json` make it run here:

1. **`tsconfigFile` points at a file that does not exist.** Stryker's
   sandbox rewrites `tsconfig.json` with `ts.parseConfigFileTextToJson`,
   an API TypeScript 7 removed. `backend/tsconfig.json` has no `extends`
   and no `references`, so the rewrite it skips is a no-op here.
2. **`vitest.pool: "forks"`.** Stryker's vitest runner defaults to the
   `threads` pool. In a worker thread `vi.stubEnv("HOME", …)` changes
   `process.env` but not the home that `os.homedir()` reads, so
   `pi.cloud.test.ts` ("refuses the configured region while the shared AWS
   config file could supply an endpoint") read the real home, missed the
   test's config file, went on to connect, and failed only under Stryker
   with «The pending stream has been canceled». `forks` is vitest 5's own
   default, the pool the regular suite uses: there the stub reaches
   `os.homedir()` and the test passes. No test is skipped. The runner still
   differs from the regular run in other ways (one worker, its own setup
   file, no coverage).
3. **`inPlace: true`.** A sandbox copy of `backend/` breaks tests that
   read files outside it by relative path (`byokValidationCases.test.ts`
   reads `packages/byok-validation/cases.json`).

### Reading the report

Open `backend/reports/mutation/mutation.html` (in CI: download the
`mutation-report` artifact). Click a file to see every mutant inline:

- **Killed (green)** — a test caught the change. Good.
- **Survived (red)** — the suite still passed with that bug in place.
  Each one is a concrete, ready-made test case: write the assertion that
  would have failed.
- **No coverage** — no test even runs that code. Coverage gap, not an
  assertion gap.

Scores last measured 2026-12-22 with all five files in scope, on vitest 5
and Stryker 10.2.0: total **75.89** (1257 killed, 5 timeout, 340
survived, 61 no coverage): access 79.02, downloadTokens 72.13, privateIp
65.73, citations 83.27, verifyCitations 70.11. The previous measurement
(2026-08-27, vitest 4) was 70.0. `ignoreStatic` is on: module-load-time mutants
(the BlockList subnet tables) can't be toggled by mutation switching and
would survive spuriously; their runtime behavior is asserted directly in
`privateIp.test.ts`. `thresholds.break` is **75**, just under the
measured total, so a run fails only on a genuine regression. That floor
comes from one run, and the 5 timeouts in it depend on machine speed: if a
slower machine fails at 75 with no change to the code, measure again
before touching the floor.
When you kill survivors, raise `break` in the same PR — floors only go up.

## SSE load harness (k6)

The streaming chat endpoint (`POST /chat`) is the product's hot path and
the source of past incidents (streams timing out on long tool calls).
`loadtest/sse-stream.js` is a [k6](https://k6.io/) scenario that ramps up
to N concurrent streaming requests and checks, per stream:

- the response is `200` + `text/event-stream`,
- the stream actually starts (the `chat_id` event arrives),
- the stream runs to completion (the `data: [DONE]` sentinel arrives),
- time-to-first-byte and full-stream duration, as metrics.

Thresholds are deliberately lenient (documented inline in the script):
TTFB p95 < 15 s, ≥ 90% of streams complete, < 20% in-stream error events.
A red run means "streams hang or the stack is falling over", not "we
missed an SLO we never agreed on".

### Running locally against the local stack

1. Start the backend as usual (see `docs/safe-local-testing.md` — a
   disposable Supabase project and low-limit provider keys; the test
   creates real chats and burns real tokens on whatever it hits).
2. Raise the chat rate limit for the run, or the harness trips it from a
   single IP immediately: `RATE_LIMIT_CHAT_MAX=100000` in `backend/.env`
   (default is 30 per 15 min per IP).
3. Get an access token for a test user, e.g. with the Supabase JS client:

   ```js
   const { data } = await supabase.auth.signInWithPassword({
     email: "test@example.com",
     password: "...",
   });
   console.log(data.session.access_token);
   ```

4. Run k6 (native binary, or the docker image if you don't have k6):

   ```bash
   BASE_URL=http://localhost:3001 AUTH_TOKEN=eyJ... VUS=5 \
     k6 run loadtest/sse-stream.js

   # or via docker (host networking so localhost resolves):
   docker run --rm -i --network host \
     -e BASE_URL=http://localhost:3001 -e AUTH_TOKEN=eyJ... -e VUS=5 \
     -v "$PWD:/work" -w /work grafana/k6:latest run loadtest/sse-stream.js
   ```

Tune with `VUS`, `RAMP_DURATION`, `HOLD_DURATION`, `PROMPT`.

There is deliberately no GitHub Actions workflow for the load harness.
One existed (`.github/workflows/loadtest.yml`, 2026-08-12 to 2026-08-27)
but was removed without ever having run: it required an externally
deployed non-production stack and a `LOADTEST_AUTH_TOKEN` repository
secret, neither of which ever existed, so it sat in the Actions tab as a
gate that could not execute. The k6 scenario above is the actual tool;
if the project ever gains a permanent staging stack, a smoke-scale
post-deploy run of it is the natural workflow to (re)add — resurrect the
removed workflow from git history as a starting point.

## What gates merges?

- **Mutation testing gates the loop's changes to the security libs.** The
  loop's local gate (`node tools/loop.mjs puerta`, step `mutacion`) runs
  `npm run test:mutation` when a diff touches a module in `mutate`, a
  backend test that imports one, or what makes Stryker run
  (`stryker.config.json`, `backend/package.json` and its lockfile, the
  vitest config), and a score under `thresholds.break` turns the gate red. A run costs about 13 minutes, so unrelated changes
  never pay it. On GitHub it stays on demand and monthly.
- **The load harness never gates.** It needs a live stack and real
  provider keys, and it detects capacity/stability drift, not the
  correctness of a single diff — it is for before/after checks around
  streaming changes and incident reproduction.
