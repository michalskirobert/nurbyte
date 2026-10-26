import assert from "node:assert/strict";
import { after, test } from "node:test";
import { createRequire } from "node:module";
import {
  mkdtempSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import ts from "typescript";

const directory = mkdtempSync(path.join(tmpdir(), "nurbyte-release-"));
for (const file of ["server/github/release", "utils/constants/site"]) {
  const source = readFileSync(
    new URL(`../src/${file}.ts`, import.meta.url),
    "utf8",
  );
  const output = path.join(directory, `${file}.js`);
  mkdirSync(path.dirname(output), { recursive: true });
  writeFileSync(
    output,
    ts.transpileModule(source, {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
      },
    }).outputText,
  );
}
const { classifyAsset, parseStableRelease } = createRequire(import.meta.url)(
  path.join(directory, "server/github/release.js"),
);
const fixture = JSON.parse(
  readFileSync(
    new URL("./fixtures/release-v2.3.3.json", import.meta.url),
    "utf8",
  ),
);
after(() => rmSync(directory, { recursive: true, force: true }));
const changed = (changes) => ({ ...structuredClone(fixture), ...changes });

test("official release has its 12 supported packages and real URLs", () => {
  const release = parseStableRelease(fixture);
  assert.equal(release.version, "2.3.3");
  assert.equal(release.assets.length, 12);
  for (const platform of ["macOS", "Windows", "Linux"])
    assert.equal(
      release.assets.filter((a) => a.platform === platform).length,
      4,
    );
  assert.ok(
    release.assets.some((a) => a.name === "Hosts.Editor-2.3.3-mac-arm64.dmg"),
  );
  assert.ok(
    release.assets.some(
      (a) =>
        a.platform === "Windows" &&
        a.format === "EXE" &&
        a.architecture === "ARM64",
    ),
  );
  assert.ok(
    release.assets.every((a) =>
      fixture.assets.some(
        (original) => original.browser_download_url === a.url,
      ),
    ),
  );
});
test("draft, prerelease and malformed responses are excluded", () => {
  for (const value of [
    null,
    {},
    [],
    "error",
    changed({ draft: true }),
    changed({ prerelease: true }),
    changed({ tag_name: "v2.4.0-beta.1" }),
    changed({ draft: undefined }),
    changed({ published_at: "invalid" }),
    changed({ assets: null }),
  ])
    assert.equal(parseStableRelease(value), null);
});
test("release URL must be official and match its tag", () => {
  for (const html_url of [
    "https://evil.example/releases/tag/v2.3.3",
    "https://github.com/michalskirobert/hosts-editor/releases/tag/v2.3.2",
    "https://github.com/michalskirobert/hosts-editor/releases/tag/%ZZ",
  ])
    assert.equal(parseStableRelease(changed({ html_url })), null);
});
test("missing packages remain absent", () => {
  assert.deepEqual(parseStableRelease(changed({ assets: [] })).assets, []);
});
test("each asset must match repository, tag, filename, upload state and size", () => {
  const original = fixture.assets[0];
  for (const change of [
    {
      browser_download_url: original.browser_download_url.replace(
        "github.com",
        "evil.example",
      ),
    },
    {
      browser_download_url: original.browser_download_url.replace(
        "/v2.3.3/",
        "/v2.3.2/",
      ),
    },
    {
      browser_download_url: original.browser_download_url.replace(
        "/hosts-editor/",
        "/different/",
      ),
    },
    { browser_download_url: `${original.browser_download_url}?redirect=evil` },
    {
      browser_download_url: original.browser_download_url.replace(
        "https:",
        "http:",
      ),
    },
    {
      browser_download_url: original.browser_download_url.replace(
        "/v2.3.3/",
        "/%ZZ/",
      ),
    },
    { name: "other-linux-amd64.deb" },
    { state: "new" },
    { size: 0 },
    { size: "100" },
  ])
    assert.deepEqual(
      parseStableRelease(changed({ assets: [{ ...original, ...change }] }))
        .assets,
      [],
    );
});
test("duplicate packages are deduplicated", () => {
  assert.equal(
    parseStableRelease(
      changed({ assets: [fixture.assets[0], fixture.assets[0]] }),
    ).assets.length,
    1,
  );
});
test("alternate naming and explicit architectures are supported", () => {
  for (const [name, platform, architecture, format] of [
    ["Hosts.Editor-9.0.0-mac-arm64.dmg", "macOS", "ARM64", "DMG"],
    ["Hosts-Editor-9.0.0-darwin-x64.zip", "macOS", "x64", "ZIP"],
    ["Hosts-Editor-9.0.0-universal.dmg", "macOS", "Universal", "DMG"],
    ["Hosts-Editor-9.0.0-windows-aarch64.msi", "Windows", "ARM64", "MSI"],
    ["hosts-editor_9.0.0_amd64.deb", "Linux", "x64", "DEB"],
    ["Hosts-Editor-9.0.0-x86_64.AppImage", "Linux", "x64", "AppImage"],
  ])
    assert.deepEqual(classifyAsset(name), { platform, architecture, format });
});
test("generic, conflicting, 32-bit and auxiliary files are hidden", () => {
  for (const name of [
    "Hosts-Editor-win.exe",
    "Hosts-Editor-win-ia32.exe",
    "Hosts-Editor-arm64-x64.dmg",
    "Hosts-Editor-mac-win-x64.zip",
    "Hosts-Editor-win-universal.exe",
    "Hosts-Editor-arm64.zip",
    "Hosts-Editor-arm64.dmg.blockmap",
    "source.tar.gz",
    "latest-mac.yml",
  ])
    assert.equal(classifyAsset(name), null, name);
});
test("a future stable release requires no website source changes", () => {
  const future = JSON.parse(
    JSON.stringify(fixture).replaceAll("2.3.3", "9.8.7"),
  );
  const release = parseStableRelease(future);
  assert.equal(release.version, "9.8.7");
  assert.ok(release.assets.every((a) => a.url.includes("/v9.8.7/")));
});

const downloadSource = ts.transpileModule(
  readFileSync(
    new URL("../src/server/github/downloads.ts", import.meta.url),
    "utf8",
  ),
  {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  },
).outputText;
const loadDownloads = async (fetcher) => {
  const { runInNewContext } = await import("node:vm");
  const exports = {};
  runInNewContext(downloadSource, {
    exports,
    fetch: fetcher,
    AbortSignal,
    require(id) {
      if (id === "server-only") return {};
      if (id === "react") return { cache: (fn) => fn };
      if (id === "./release") return { parseStableRelease };
      if (id.includes("constants/site"))
        return { hostsRepository: "michalskirobert/hosts-editor" };
      throw new Error(`Unexpected import: ${id}`);
    },
  });
  return exports.getStableRelease;
};
test("server fetch uses official API, bounded abort and 30-minute revalidation", async () => {
  let captured;
  const getRelease = await loadDownloads(async (url, options) => {
    captured = { url, options };
    return new Response(JSON.stringify(fixture));
  });
  assert.equal((await getRelease()).version, "2.3.3");
  assert.equal(
    captured.url,
    "https://api.github.com/repos/michalskirobert/hosts-editor/releases/latest",
  );
  assert.equal(captured.options.next.revalidate, 1800);
  assert.ok(captured.options.signal instanceof AbortSignal);
  assert.equal(captured.options.headers.Authorization, undefined);
});
test("GitHub unavailability, rate limiting and missing release return explicit fallback", async () => {
  for (const status of [403, 404, 429, 500, 503]) {
    const getRelease = await loadDownloads(
      async () => new Response("unavailable", { status }),
    );
    assert.equal(await getRelease(), null);
  }
});
test("network failures, timeouts and invalid JSON return fallback", async () => {
  for (const fetcher of [
    async () => {
      throw new TypeError("fetch failed");
    },
    async () => {
      throw new DOMException("Timed out", "TimeoutError");
    },
    async () => new Response("invalid JSON"),
  ])
    assert.equal(await (await loadDownloads(fetcher))(), null);
});
