"use strict";
// Every text the shell shows has its Spanish, and the catalog holds no more.
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");
const { ES, t } = require("./i18n");

const files = fs
  .readdirSync(__dirname, { recursive: true })
  .map((file) => path.join(__dirname, file));
const read = (file) => fs.readFileSync(file, "utf8");
const pages = files.filter((file) => file.endsWith(".html"));
const code = files.filter(
  (file) => /\.(js|html)$/.test(file) && !/\.test\.js$|i18n\.js$/.test(file),
);

/** The texts written in a page's own markup. */
function markup(html) {
  return html
    .slice(html.indexOf("<body>"))
    .replace(/<script[\s\S]*?<\/script>/g, "")
    .split(/<[^>]*>/)
    .map((text) => text.replace(/\s+/g, " ").trim().replaceAll("&amp;", "&"))
    .filter(Boolean);
}

test("every text has an entry and every entry is used", () => {
  const used = new Set([
    ...pages.flatMap((page) => markup(read(page))),
    ...code.flatMap((file) => [...read(file).matchAll(/\bt\("([^"]+)"/g)].map((m) => m[1])),
  ]);
  assert.ok(pages.length === 3 && used.size > 60, "the scan reads the shell");
  assert.deepEqual([...used].filter((text) => !(text in ES)), [], "texts without Spanish");
  assert.deepEqual(Object.keys(ES).filter((text) => !used.has(text)), [], "entries nothing shows");
});

test("no text reaches the screen without t()", () => {
  // Where the shell hands a text to a person: the progress of the local
  // workspace, the connection page, a dialog, and what a page writes.
  const shown =
    /(?:\bstatus\(|showConnectPage\(|\b(?:title|message|detail|buttonLabel): |textContent = )(?=["'`][^"'`]*\p{L})/u;
  const bare = code.flatMap((file) =>
    read(file).split("\n").filter((line) => shown.test(line)).map((line) => `${path.basename(file)}: ${line.trim()}`),
  );
  assert.deepEqual(bare, []);
});

test("each page translates its markup in the shell's language before its own script", () => {
  for (const page of pages) {
    const html = read(page);
    const [first] = html.match(/<script[^>]*>/);
    assert.equal(first, '<script src="../i18n.js">', path.basename(page));
    const nodes = markup(html).map((text) => ({ data: `\n  ${text}\n`, parentElement: { closest: () => null } }));
    for (const language of ["es", "en"]) {
      const shown = nodes.map((node) => ({ ...node }));
      let at = -1;
      const document = {
        documentElement: {},
        body: {},
        createTreeWalker: () => ({
          nextNode: () => ++at < shown.length,
          get currentNode() { return shown[at]; },
        }),
      };
      const window = { mikeDesktop: { language } };
      vm.runInNewContext(read(path.join(__dirname, "i18n.js")), { window, document, NodeFilter: { SHOW_TEXT: 4 } });
      assert.equal(document.documentElement.lang, language);
      assert.deepEqual(
        shown.map((node) => node.data.trim()),
        markup(html).map((text) => (language === "en" ? text : ES[text])),
      );
    }
  }
  // Main passes the language to the preload, which gives it to these pages.
  assert.match(read(path.join(__dirname, "main.js")), /additionalArguments: \[`--mike-language=\$\{language\}`\]/);
  assert.match(read(path.join(__dirname, "preload.js")), /argv\.includes\("--mike-language=en"\)/);
});

test("a translation keeps the values of its text", () => {
  const values = (text) => (text.match(/\{\w+\}/g) ?? []).sort();
  for (const [text, words] of Object.entries(ES)) assert.deepEqual(values(words), values(text), text);
  assert.equal(t("Applying update {name}…", { name: "x.sql" }), "Aplicando la actualización x.sql…");
});

test("menus carry a translated label, roles included", () => {
  const main = read(path.join(__dirname, "main.js"));
  const bare = main.split("\n").filter(
    (line) => /\{ role: "/.test(line) && !/label: t\(/.test(line)
      || /label: ["`]/.test(line),
  );
  assert.deepEqual(bare, []);
});

test("UI_LANGUAGE=en keeps the English", () => {
  const english = execFileSync(
    process.execPath,
    ["-p", 'require("./i18n").t("Quit {app}", { app: "Mike" })'],
    { cwd: __dirname, env: { ...process.env, UI_LANGUAGE: "en" }, encoding: "utf8" },
  );
  assert.equal(english.trim(), "Quit Mike");
});
