import assert from "node:assert/strict";
import { after, test } from "node:test";
import { createRequire } from "node:module";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import ts from "typescript";

const directory = mkdtempSync(path.join(tmpdir(), "nurbyte-captcha-"));
const file = path.join(directory, "captcha.cjs");
writeFileSync(
  file,
  ts.transpileModule(
    readFileSync(
      new URL("../src/server/captcha/captcha.service.ts", import.meta.url),
      "utf8",
    ),
    {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
      },
    },
  ).outputText,
);
const { createCaptcha, verifyCaptcha } = createRequire(import.meta.url)(file);
const originalSecret = process.env.FEEDBACK_CAPTCHA_SECRET;
process.env.FEEDBACK_CAPTCHA_SECRET = "test-secret-not-a-production-credential";
after(() => {
  if (originalSecret === undefined) delete process.env.FEEDBACK_CAPTCHA_SECRET;
  else process.env.FEEDBACK_CAPTCHA_SECRET = originalSecret;
  rmSync(directory, { recursive: true, force: true });
});
const challenge = () => {
  const data = createCaptcha();
  const svg = Buffer.from(data.imageDataUrl.split(",")[1], "base64").toString();
  const answer = [...svg.matchAll(/<text[^>]*>([^<]+)<\/text>/g)]
    .map((match) => match[1])
    .join("");
  return { ...data, answer };
};
test("token does not disclose the answer and accepts the correct response", () => {
  const data = challenge();
  const decoded = Buffer.from(data.token, "base64url").toString();
  assert.equal(decoded.split(":").length, 3);
  assert.ok(!decoded.includes(data.answer));
  assert.equal(verifyCaptcha(data.token, data.answer), true);
  assert.equal(
    verifyCaptcha(data.token, ` ${data.answer.toLowerCase()} `),
    true,
  );
});
test("wrong responses, malformed and tampered tokens fail", () => {
  const data = challenge();
  assert.equal(verifyCaptcha(data.token, "WRONG!"), false);
  assert.equal(verifyCaptcha("invalid", data.answer), false);
  const parts = Buffer.from(data.token, "base64url").toString().split(":");
  parts[1] = "changed-nonce";
  assert.equal(
    verifyCaptcha(
      Buffer.from(parts.join(":")).toString("base64url"),
      data.answer,
    ),
    false,
  );
});
test("expired challenges fail", () => {
  const data = challenge();
  const originalNow = Date.now;
  try {
    Date.now = () => originalNow() + 6 * 60 * 1000;
    assert.equal(verifyCaptcha(data.token, data.answer), false);
  } finally {
    Date.now = originalNow;
  }
});
test("changing the signing secret invalidates existing challenges", () => {
  const data = challenge();
  const secret = process.env.FEEDBACK_CAPTCHA_SECRET;
  try {
    process.env.FEEDBACK_CAPTCHA_SECRET = "different-test-secret";
    assert.equal(verifyCaptcha(data.token, data.answer), false);
  } finally {
    process.env.FEEDBACK_CAPTCHA_SECRET = secret;
  }
});
