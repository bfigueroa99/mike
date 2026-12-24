"use strict";
// Every text the shell shows has its Spanish, and the catalog holds no more.
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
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
