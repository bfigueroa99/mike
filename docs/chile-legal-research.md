# Chilean law

Mike can search and read Chilean legislation and decisions of the Tribunal
Constitucional, the Tribunales Tributarios y Aduaneros and the Tribunales
Ambientales, and cite them in assistant answers like attached documents. It
also adapts its answers when the work is Chilean.

## Chilean legal context

The assistant gets a Chilean legal context in its system prompt
(`backend/src/lib/chileJurisdiction.ts`). It has two parts.

**Chilean law:**

- civil-law reasoning (article 3 of the Código Civil: a judgment binds only
  its case);
- citation forms: "Ley N° 19.496", and court + Rol N° (or RIT/RUC) + date;
- días corridos versus días hábiles;
- amounts in pesos and UF/UTM, RUT formatting, and Spanish dates.

**Chilean courts and jurisdiction:**

- ordinary, special and arbitral courts, and which sit inside the Poder
  Judicial;
- competencia absoluta and the limits of prórroga de competencia and of a
  domicilio convencional;
- the three kinds of árbitro, matters that must or cannot be arbitrated,
  CAM Santiago clauses and Ley N° 19.971;
- the main recursos and their deadlines, protección and amparo;
- exequátur of foreign judgments and awards.

The context applies when the jurisdiction names Chile, however it was written:
"Chile", "chile", "Santiago, Chile", "Chilean law". The value is only tested;
it is never copied into the guidance, and stays fenced as a profile fact. It
applies to three kinds of work:

- **The user's profile.** **Settings > Personalisation > Jurisdiction** names
  Chile. This reaches assistant, project and Word chats.
- **A workflow.** A workflow attached in the conversation is marked for Chile
  (its jurisdictions include Chile), even when the profile names another
  country. This reaches assistant, project and Word chats
  (`buildWorkJurisdictionGuidancePrompt`).
- **A playbook.** A playbook review runs a playbook marked for Chile; its
  system prompt says to read the contract under Chilean law.

Related settings:

- **Settings > Personalisation > Response language** offers
  *Spanish (Chile)* (`es-CL`), alongside the existing *Spanish*.
- When the profile names Chile, tabular review's column presets put Chilean
  contract presets first. Everyone else sees the usual presets. The Chilean
  presets are:
  - parties and RUT;
  - personería;
  - governing law and disputes;
  - domicile and competent court;
  - arbitration clause;
  - price and readjustment in CLP/UF;
  - term and renewal;
  - early termination;
  - penalties.

## The connector

**Settings > Connectors > Discover > Chilean law** adds the connector to the
selected workspace. There is nothing to enter: its sources are public and need
no key. Once added it is listed under **Installed**, where its switch turns it
on or off for that workspace and **Manage** explains what it reads and offers
**Remove**, which sends it back to Discover. Like every connector it is per
workspace (see [Connectors](connectors.md#workspace-availability)); the switch
is stored in `user_chile_legal_connections`.

While the workspace has it on, assistant and project chats get six tools:

| Tool | Source | What it does |
| --- | --- | --- |
| `chile_search_legislation` | BCN open data (SPARQL) | Finds norms by title words, number and kind; the codes and the Constitution by their usual name |
| `chile_read_legislation` | Ley Chile (BCN) | Reads a norm's consolidated text in force, or one article of it |
| `chile_search_tc_decisions` | Tribunal Constitucional | Finds decisions by words, with their rol, kind of proceeding and matching paragraphs |
| `chile_read_tc_decision` | Tribunal Constitucional | Reads a decision by its rol |
| `chile_search_court_decisions` | Tribunales Tributarios y Aduaneros, Tribunales Ambientales | Finds decisions of the court chosen (`tributario_aduanero` or `ambiental`) by words, with the court's own descriptors and summary |
| `chile_read_court_decision` | Tribunales Tributarios y Aduaneros, Tribunales Ambientales | Reads a decision: a tax or customs one by its RIT, an environmental one by the search's id |

Tabular review and the Word add-in do not offer them. Subagents of a chat that
has them get them too.

A norm, article or decision the assistant reads becomes a source of that answer
(`clnorma:<idNorma>`, `clnorma:<idNorma>:art:<article>`, `cltc:<rol>`,
`cltta:<RIT>`, `clamb:<id>`). It is
cited with quotes that must occur verbatim in the text read
(`quote_verification: "exact"`). The sources break their lines at a fixed width,
so a quote may write a line break as a space (`hardWrappedText`); the citation
then carries the source's own passage. The source panel reads the same text again
from the official source (`sourceDocuments.chile.ts`). Nothing from the sources
is stored with the chat. A result carries the first 60,000 characters of the
text; the whole text is the source, and the assistant is told to read the rest
with `read_document` before relying on it. A source over 400,000 characters, as
a code is, is not handed over whole: the assistant is told to search it with
`find_in_document` or to read one article.

Calls appear in the chat as connector calls ("Chilean law: Read legislation").
Text returned by the sources is fenced as untrusted content, like web pages and
other connector results.

## Sources, and what is deliberately missing

Only official sources whose terms allow automated access are used:

- **Biblioteca del Congreso Nacional, open data** (`datos.bcn.cl/sparql`):
  search and metadata of norms.
- **Ley Chile** (`www.leychile.cl/Consulta/obtxml`): the consolidated text of a
  norm, the XML address BCN's own data names for each norm. Ley Chile may
  refuse connections from outside Chile. When it does, the tool says so (in the
  repository's words, never the source's page) and the assistant is told to
  give the norm's link instead of quoting from memory. Deployments outside
  Chile should expect searches to work and reads to fail.
- **Tribunal Constitucional** (`buscador-backend.tcchile.cl`): the anonymous
  public search the TC's own search page uses. A decision it marks as reserved
  is neither listed nor read.
- **Tribunales Tributarios y Aduaneros** (`ojv.tta.cl/api/sentencias`): the
  anonymous API behind the TTA's own case-law search. A search lists cases with
  their RIT and the court's descriptors and summary, a case's documents list its
  judgment, and the judgment is a PDF. Only the tribunal's own judgment is
  read; appeals in the case file are not. Its search matches a phrase as
  written against upper-case text, so the query is upper-cased (accents kept).
  `ojv.tta.cl` publishes no `robots.txt`, and `www.tta.cl`'s allows every
  agent.
- **Tribunales Ambientales** (`www.buscadorambiental.cl/buscador-api`): the
  three environmental courts' joint case-law search. It also lists the Corte
  Suprema's and the Cortes de Apelaciones' rulings on their cases; the search
  is restricted to the three courts, and only a record whose PDF is the court's
  own judgment ("S2TA Rol N° R-484-2024") is listed or read. The site
  publishes no `robots.txt`.

Decision PDFs are parsed in the isolated extraction process, like uploaded PDFs
(`lib/extraction/isolated.ts`), into the same text `read_document` gives the
model; a scanned PDF is reported as unreadable rather than read as blank. The
last sixteen texts (up to 600,000 characters each) are kept for 30 minutes, so
reading the rest of a decision or opening it in the panel does not download and
parse it again.

Not included:

- **Poder Judicial** (Corte Suprema and Cortes de Apelaciones): its search bans
  automated clients. A deployment that needs this case law can add an MCP
  connector from a provider with a licence to it. Their rulings listed by the
  environmental courts' search are left out too.
- **Contraloría General de la República** (dictámenes): its `robots.txt`
  disallows every path.
- **Tribunal de Defensa de la Libre Competencia**: its decisions are PDFs under
  a path its `robots.txt` disallows.
- **Other special courts** (Tribunal Calificador de Elecciones, Tribunal de
  Contratación Pública, Tribunal de Propiedad Industrial, and the environmental
  courts' own case-management systems): they need a session or login, refuse
  automated clients, or fail to serve their documents.

All requests go through `guardedFetch` (the SSRF guard), with a 20-second
timeout (30 for Ley Chile and for decision PDFs) and an 8 MiB response cap
(16 MiB for a decision PDF). A source that answers
429 tells the assistant to stop calling it for that answer. A 404 is reported as
the source not answering, never as "no such norm or decision": only the
environmental courts' read by id answers 404 for an id it does not have.

## Code

- `backend/src/lib/chileLegal/`: the source clients (`bcn.ts`, `leychile.ts`,
  `tc.ts`, `tta.ts`, `ambiental.ts`), decision PDFs (`decisionPdf.ts`), shared
  HTTP handling (`http.ts`), the citable documents (`documents.ts`) and the
  fields each client reads from a source's answer (`shape.ts`). The facade is
  `index.ts`.
- `backend/src/lib/chileLegalConnections.ts`: the per-workspace switch.
- `backend/src/modules/chat/engine/tools/chileLegalTools.ts`: tool schemas,
  system prompt and executor; dispatched from `toolDispatcher.ts`, offered by
  `runLLMStream` only with `includeChileLegalTools`.
- `backend/src/modules/source-documents/sourceDocuments.chile.ts`: the panel's
  provider.
- `backend/src/modules/user/user.chileLegal.ts` and
  `GET`/`PATCH`/`DELETE /user/integrations/chile-legal`.
- `frontend/src/app/components/settings/ChileLegalConnector.tsx`: the hook and
  the details dialog.

## Canary

`scripts/chile-legal-canary.mjs` runs one known search in BCN, the Tribunal
Constitucional, the Tribunales Tributarios y Aduaneros and the Tribunales
Ambientales, and one read in Ley Chile, through the backend's own clients.
It checks each raw answer against the fields the clients read
(`missingChileSourceFields` in `shape.ts`), because the clients skip a record
that lacks them: a renamed field would otherwise look like a search that found
less. Build the backend first:

```sh
npm ci --prefix backend && npm run build --prefix backend
node scripts/chile-legal-canary.mjs
```

It prints one line per source with only its outcome, never queries or texts:
`ok` (with the result count), `bloqueada` (the source refused this network,
HTTP 401, 403 or 429), `error del servidor` (a 5xx, or a 4xx when the host's root
fails too, with the status; or a 200 whose body is an error object,
`{"error": …}` or a non-empty `{"errors": […]}`), `cambió de forma` (with the
missing fields, or a 4xx on the endpoint while the root answers: the endpoint
moved), `sin resultados` or `no responde` (the source could not be reached, or
timed out). It exits 1 when a source changed shape or found nothing. A blocked,
failing or silent source does not fail the run: none of them is something a
change on this side can repair. A source with a server error also gets an
`aviso` line before the summary, so a run with one is not read as all good. Ley Chile has refused connections from outside
Chile, so from many networks it reads `bloqueada`. On 2026-12-22 every path of
`datos.bcn.cl` answered nginx's 404 page, and the canary read it as
`sin resultados` before `error del servidor` existed. The last line says how
many sources were actually checked; a server error does not count as checked.
Requests go through `guardedFetch`, like the backend's own clients; the
per-source logic is `backend/src/lib/chileLegal/canary.ts`, with its tests.

## Database

Existing deployments must apply
`backend/migrations/20261206_01_user_chile_legal_connections.sql`. Fresh
installations already include the table in `backend/schema.sql`. Until the
migration runs the connector reads as not added.

## Limits and known gaps

- The Ley Chile XML parser was written against BCN's published structure and a
  hand-made fixture, and is now also tested against a real response: Ley 20.393
  (`idNorma` 1008668, taken on 2026-12-22, in
  `backend/src/lib/chileLegal/__tests__/fixtures/leychile-ley-20393.xml`),
  whose artículos sit inside párrafos inside títulos inside the "Doble
  Articulado" of its Artículo Primero, with names such as `11 BIS` and
  `17 QUÁTER`. Article lookup finds them by number, by `bis`/`quáter` with or
  without the accent, by ordinal (`primero`) and by a number with a letter
  (`183-A`, also written `183 a`). When a norm carries several laws with the
  same article number, as DFL 1 of 2000 does with the Código Civil, a line in
  brackets before each article says inside which article of the norm it sits.
  The parser keeps every part's text in document order whatever the nesting,
  so an unexpected structure degrades to a
  whole-norm read rather than failing. One norm is not all of them: a code with
  libros, or a norm with repealed parts, has not been checked against live XML.
- The TC's, the TTA's and the environmental courts' search backends are not
  documented APIs. A change of shape can make the tools return fewer results
  rather than an error; run the canary (above) to tell the two apart.
- The TTA search finds a phrase, not separate words: "GASTOS RECHAZADOS" finds
  cases that "RENTA IVA" does not.
- A tax, customs or environmental decision may have been appealed. The tools
  do not say what became of it, and the assistant is told to say so.
- Interface text is being translated into Spanish (Chile) in steps; see
  [Interface language](interface-language.md). Until a step lands, its screens
  are in English.
