import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import vm from "node:vm";
import ts from "typescript";

const source = ts.transpileModule(readFileSync(new URL("../src/server/captcha/contact-challenge.ts", import.meta.url), "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
const exports = {};
vm.runInNewContext(source, { exports, require: createRequire(import.meta.url), Buffer, Date, process: { env: { FEEDBACK_CAPTCHA_SECRET: "test-only-secret" } } });

test("contact challenge accepts the answer and rejects incorrect or tampered tokens", () => {
  const { question, token } = exports.createContactChallenge();
  const [, left, right] = question.match(/(\d+) \+ (\d+)/);
  assert.equal(exports.verifyContactChallenge(token, String(Number(left) + Number(right))), true);
  assert.equal(exports.verifyContactChallenge(token, "99"), false);
  assert.equal(exports.verifyContactChallenge(`${token}x`, String(Number(left) + Number(right))), false);
});
