import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import vm from "node:vm";
import ts from "typescript";

const compile = (name) =>
  ts.transpileModule(readFileSync(new URL(name, import.meta.url), "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      jsx: ts.JsxEmit.ReactJSX,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText;
const constants = { exports: {} };
vm.runInNewContext(
  compile("../src/utils/constants/display-mode.ts"),
  constants,
);
const { INTRO_SESSION_KEY, DISPLAY_INIT } = constants.exports;

const setup = ({ seen = false, hero = true, blocked = false } = {}) => {
  const values = new Map(seen ? [[INTRO_SESSION_KEY, "1"]] : []);
  const storage = {
    getItem: (key) => {
      if (blocked) throw new Error("blocked");
      return values.get(key) ?? null;
    },
    setItem: (key, value) => {
      if (blocked) throw new Error("blocked");
      values.set(key, value);
    },
  };
  const timers = new Map();
  const listeners = new Map();
  const changes = [];
  let now = 0,
    nextId = 0,
    effect;
  const context = {
    exports: {},
    sessionStorage: storage,
    document: { documentElement: { dataset: { heroReady: String(hero) } } },
    performance: { now: () => now },
    requestAnimationFrame: (callback) => {
      callback();
      return 0;
    },
    cancelAnimationFrame() {},
    window: {
      setTimeout: (callback, delay) => {
        const id = ++nextId;
        timers.set(id, { at: now + delay, callback });
        return id;
      },
      clearTimeout: (id) => timers.delete(id),
      addEventListener: (name, callback) => listeners.set(name, callback),
      removeEventListener: (name) => listeners.delete(name),
    },
    require: (name) => {
      if (name === "react")
        return {
          useState: (value) => [value, (next) => changes.push(next)],
          useEffect: (fn) => {
            effect = fn;
          },
        };
      if (name === "react/jsx-runtime")
        return { jsx: () => null, jsxs: () => null };
      if (name.includes("display-mode")) return constants.exports;
      return { default: {} };
    },
  };
  vm.runInNewContext(
    compile("../src/components/AppIntro/AppIntro.tsx"),
    context,
  );
  context.exports.default();
  const cleanup = effect();
  const advance = (duration) => {
    const end = now + duration;
    while (true) {
      const next = [...timers.entries()]
        .filter(([, timer]) => timer.at <= end)
        .sort((a, b) => a[1].at - b[1].at)[0];
      if (!next) break;
      timers.delete(next[0]);
      now = next[1].at;
      next[1].callback();
    }
    now = end;
  };
  return {
    values,
    changes,
    advance,
    cleanup,
    ready: () => listeners.get("nurbyte:hero-ready")?.(),
  };
};

test("intro is recorded only after the complete animation and exit", () => {
  const intro = setup();
  intro.advance(2199);
  assert.equal(intro.values.size, 0);
  intro.advance(1);
  assert.equal(intro.values.size, 0);
  intro.advance(419);
  assert.equal(intro.values.size, 0);
  intro.advance(1);
  assert.equal(intro.values.get(INTRO_SESSION_KEY), "1");
});
test("intro waits for the hero after its minimum duration", () => {
  const intro = setup({ hero: false });
  intro.advance(3000);
  assert.deepEqual(intro.changes, []);
  intro.ready();
  intro.advance(420);
  assert.equal(intro.values.get(INTRO_SESSION_KEY), "1");
});
test("hero timeout releases the page without marking a successful intro", () => {
  const intro = setup({ hero: false });
  intro.advance(5420);
  assert.deepEqual(intro.changes, [true, false]);
  assert.equal(intro.values.size, 0);
});
test("navigation away before completion does not mark the intro seen", () => {
  const intro = setup();
  intro.advance(2300);
  intro.cleanup();
  intro.advance(4000);
  assert.equal(intro.values.size, 0);
});
test("a completed tab session skips the intro immediately", () => {
  const intro = setup({ seen: true });
  assert.deepEqual(intro.changes, [false]);
  intro.advance(6000);
  assert.deepEqual(intro.changes, [false]);
});
test("storage denial does not block completion", () => {
  const intro = setup({ blocked: true });
  assert.doesNotThrow(() => intro.advance(5420));
  assert.deepEqual(intro.changes, [true, false]);
});
test("pre-paint initialization restores mode and hides completed-session intro", () => {
  const dataset = {};
  vm.runInNewContext(DISPLAY_INIT, {
    document: { documentElement: { dataset } },
    localStorage: { getItem: () => "contrast" },
    sessionStorage: { getItem: () => "1" },
  });
  assert.deepEqual(dataset, { displayMode: "contrast", introSeen: "true" });
});
test("pre-paint initialization tolerates unavailable storage", () => {
  const dataset = {};
  const unavailable = {
    getItem() {
      throw new Error("blocked");
    },
  };
  assert.doesNotThrow(() =>
    vm.runInNewContext(DISPLAY_INIT, {
      document: { documentElement: { dataset } },
      localStorage: unavailable,
      sessionStorage: unavailable,
    }),
  );
  assert.deepEqual(dataset, { displayMode: "light" });
});
