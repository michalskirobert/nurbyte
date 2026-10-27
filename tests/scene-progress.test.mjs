import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import vm from "node:vm";
import ts from "typescript";

const context = { exports: {} };
vm.runInNewContext(
  ts.transpileModule(
    readFileSync(
      new URL(
        "../src/components/HomeBackground/scene-progress.ts",
        import.meta.url,
      ),
      "utf8",
    ),
    {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
      },
    },
  ).outputText,
  context,
);
const { getSceneProgress } = context.exports;
const offsets = [0, 1000, 2000, 3000, 4000];
const sample = (center, compact = false, reduced = false) =>
  getSceneProgress(offsets, center, 1000, compact, reduced);

test("each scene boundary blends from zero through half to full coverage", () => {
  for (let index = 1; index < offsets.length; index++) {
    assert.equal(sample(offsets[index] - 420).progress, 0);
    assert.equal(sample(offsets[index]).progress, 0.5);
    assert.equal(sample(offsets[index] + 420).progress, 1);
    assert.equal(sample(offsets[index]).previous, index - 1);
    assert.equal(sample(offsets[index]).current, index);
  }
});
test("slow forward scrolling changes progress monotonically with eased endpoints", () => {
  let previous = 0;
  for (let center = 1580; center <= 2420; center += 1) {
    const { progress } = sample(center);
    assert.ok(progress >= previous && progress <= 1);
    previous = progress;
  }
  assert.ok(sample(1581).progress < 0.00001);
  assert.ok(1 - sample(2419).progress < 0.00001);
});
test("stopping preserves the exact blend, with no time-based completion", () => {
  const first = sample(1870);
  assert.ok(first.progress > 0 && first.progress < 1);
  for (let index = 0; index < 100; index++)
    assert.equal(sample(1870).progress, first.progress);
});
test("reverse scrolling returns to the same blend without history or hysteresis", () => {
  const forward = [1600, 1800, 2000, 2200, 2400].map(
    (center) => sample(center).progress,
  );
  const reverse = [2400, 2200, 2000, 1800, 1600]
    .map((center) => sample(center).progress)
    .reverse();
  assert.deepEqual(forward, reverse);
});
test("compact and short sections keep adjacent transition ranges separate", () => {
  assert.equal(sample(1700, true).progress, 0);
  assert.equal(sample(2000, true).progress, 0.5);
  assert.equal(sample(2300, true).progress, 1);
  const short = [0, 200, 400, 600];
  assert.equal(getSceneProgress(short, 290, 1000, false, false).progress, 1);
  assert.equal(getSceneProgress(short, 310, 1000, false, false).progress, 0);
  const jump = sample(5000);
  assert.equal(jump.current, 4);
  assert.equal(jump.progress, 1);
});
test("reduced motion switches discretely at the boundary", () => {
  assert.equal(sample(1999, false, true).current, 1);
  assert.equal(sample(2000, false, true).current, 2);
  assert.equal(sample(2000, false, true).progress, 1);
});
