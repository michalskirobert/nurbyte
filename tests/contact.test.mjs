import assert from "node:assert/strict";
import { test } from "node:test";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";

const require = createRequire(import.meta.url);
const source = ts.transpileModule(
  readFileSync(
    new URL("../src/app/api/contact/route.ts", import.meta.url),
    "utf8",
  ),
  {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  },
).outputText;
const valid = {
  name: "Test User",
  email: "test@example.com",
  category: "project",
  message: "A test message with enough characters.",
  captchaToken: "valid-token",
  captchaAnswer: "ABC234",
};
const config = {
  SMTP_HOST: "smtp.example.invalid",
  SMTP_USER: "test",
  SMTP_PASS: "test-only",
  MAIL_TO_EMAIL: "owner@example.com",
  MAIL_FROM_EMAIL: "sender@example.com",
};
const handler = (failure) => {
  const sent = [];
  const exports = {};
  vm.runInNewContext(source, {
    exports,
    process: { env: { ...config } },
    console: { warn() {}, error() {} },
    require(id) {
      if (id === "@/server/captcha/contact-challenge")
        return { verifyContactChallenge: (token, answer) => token === "valid-token" && answer === "ABC234" };
      if (id === "nodemailer")
        return {
          createTransport() {
            return {
              async sendMail(mail) {
                sent.push(mail);
                if (failure === sent.length)
                  throw new Error("simulated transport error");
                return { messageId: "test-id" };
              },
            };
          },
        };
      if (id === "@/lib/mail/templates")
        return {
          ownerMail: () => ({ subject: "owner" }),
          confirmationMail: () => ({ subject: "confirmation" }),
        };
      return require(id);
    },
  });
  return { POST: exports.POST, sent };
};
const request = (body) =>
  new Request("https://nurbyte.dev/api/contact", {
    method: "POST",
    body: JSON.stringify(body),
    headers: { "Content-Type": "application/json" },
  });

test("malformed JSON and invalid field types return 400 before sending", async () => {
  const { POST, sent } = handler();
  assert.equal(
    (
      await POST(
        new Request("https://nurbyte.dev/api/contact", {
          method: "POST",
          body: "{",
        }),
      )
    ).status,
    400,
  );
  for (const body of [
    null,
    [],
    { ...valid, name: 42 },
    { ...valid, email: "invalid" },
    { ...valid, category: "unknown" },
    { ...valid, message: "short" },
    { ...valid, name: "a".repeat(81) },
  ])
    assert.equal((await POST(request(body))).status, 400);
  assert.equal(sent.length, 0);
});
test("incorrect verification is rejected before sending mail", async () => {
  const { POST, sent } = handler();
  assert.equal((await POST(request({ ...valid, captchaAnswer: "WRONG" }))).status, 400);
  assert.equal(sent.length, 0);
});
test("valid mail returns success without internal SMTP identifiers", async () => {
  const { POST, sent } = handler();
  const response = await POST(request(valid));
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true, confirmationSent: true });
  assert.equal(sent.length, 2);
  assert.equal(sent[0].to, "owner@example.com");
  assert.equal(sent[1].to, "test@example.com");
});
test("a failed confirmation does not invite resending an already delivered inquiry", async () => {
  const { POST, sent } = handler(2);
  const response = await POST(request(valid));
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    ok: true,
    confirmationSent: false,
  });
  assert.equal(sent.length, 2);
});
test("failed owner delivery returns an error and never sends a false confirmation", async () => {
  const { POST, sent } = handler(1);
  const response = await POST(request(valid));
  assert.equal(response.status, 500);
  assert.equal((await response.json()).ok, false);
  assert.equal(sent.length, 1);
});
