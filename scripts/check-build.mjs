import assert from "node:assert/strict";
import { readFileSync, statSync, existsSync } from "node:fs";
import path from "node:path";

const root = process.cwd();
const routes = ["index", "hosts-editor", "docflow", "_not-found"];
const results = {};
for (const route of routes) {
  const file = path.join(root, ".next/server/app", `${route}.html`);
  const html = readFileSync(file, "utf8");
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(new Set(ids).size, ids.length, `${route}: duplicate IDs`);
  assert.equal(
    [...html.matchAll(/<h1(?:\s|>)/g)].length,
    1,
    `${route}: H1 count`,
  );
  assert.ok(ids.includes("main-content"), `${route}: missing skip-link target`);
  const css = [
    ...new Set(
      [...html.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*>/g)].map(
        (match) => match[0].match(/href="([^"]+)"/)[1].split("?")[0],
      ),
    ),
  ];
  const js = [
    ...new Set(
      [...html.matchAll(/<script\b[^>]*src="([^"]+)"/g)].map(
        (match) => match[1].split("?")[0],
      ),
    ),
  ];
  const bytes = (files) =>
    files.reduce(
      (total, url) =>
        total +
        statSync(path.join(root, ".next", url.replace(/^\/_next\//, ""))).size,
      0,
    );
  const data = [
    ...html.matchAll(
      /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,
    ),
  ].map((match) => JSON.parse(match[1]));
  assert.ok(data.length > 0, `${route}: no structured data`);
  for (const match of html.matchAll(/href="#([^"]+)"/g))
    assert.ok(ids.includes(match[1]), `${route}: missing anchor ${match[1]}`);
  for (const match of html.matchAll(/(?:src|href)="(\/assets\/[^"?]+)"/g))
    assert.ok(
      existsSync(path.join(root, "public", match[1])),
      `${route}: missing asset ${match[1]}`,
    );
  if (["hosts-editor", "docflow"].includes(route)) {
    assert.ok(
      !html.includes("NurByte is loading"),
      `${route}: homepage intro leaked`,
    );
    assert.ok(
      !html.toLowerCase().includes("invoicing workflows"),
      `${route}: unverified invoicing claim`,
    );
    assert.equal(
      data.filter((item) => item["@type"] === "SoftwareApplication").length,
      1,
    );
  }
  if (route === "hosts-editor") {
    for (const id of [
      "download",
      "installation",
      "macos-security",
      "macos-installation",
      "windows-installation",
      "linux-installation",
      "troubleshooting",
    ])
      assert.ok(ids.includes(id), `missing ${id}`);
  }
  if (route === "_not-found") {
    const lady = html.match(
      /<button[^>]*data-lady-state="search"[\s\S]*?<\/button>/,
    )?.[0];
    assert.ok(lady, "404: missing interactive mascot");
    assert.equal(
      [...lady.matchAll(/<img\b/g)].length,
      1,
      "404: more than one mascot frame rendered",
    );
    const styles = css
      .map((url) =>
        readFileSync(
          path.join(root, ".next", url.replace(/^\/_next\//, "")),
          "utf8",
        ),
      )
      .join("\n");
    const moduleClasses = [...html.matchAll(/class="([^"]+)"/g)]
      .flatMap((match) => match[1].split(/\s+/))
      .filter(
        (name) =>
          name.includes("NotFound-module") ||
          name.includes("NotFoundLady-module"),
      );
    assert.ok(moduleClasses.length > 5, "404: expected scoped page styles");
    for (const name of moduleClasses)
      assert.ok(styles.includes(`.${name}`), `404: stylesheet missing ${name}`);
  }
  results[route] = {
    html_bytes: Buffer.byteLength(html),
    css_bytes: bytes(css),
    js_bytes: bytes(js),
    stylesheets: css.length,
    script_files: js.length,
    json_ld_blocks: data.length,
  };
}
console.log(JSON.stringify(results, null, 2));
