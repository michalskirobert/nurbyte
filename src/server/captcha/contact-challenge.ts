import { createHmac, randomBytes, randomInt, timingSafeEqual } from "node:crypto";

const ttl = 5 * 60 * 1000;
const sign = (value: string) => {
  const secret = process.env.FEEDBACK_CAPTCHA_SECRET?.trim();
  if (!secret) throw new Error("FEEDBACK_CAPTCHA_SECRET is not configured.");
  return createHmac("sha256", secret).update(value).digest("base64url");
};

export function createContactChallenge() {
  const left = randomInt(2, 10);
  const right = randomInt(2, 10);
  const expires = Date.now() + ttl;
  const nonce = randomBytes(12).toString("base64url");
  const payload = `${left}:${right}:${expires}:${nonce}`;
  const token = Buffer.from(`${payload}:${sign(payload)}`).toString("base64url");
  return { question: `What is ${left} + ${right}?`, token };
}

export function verifyContactChallenge(token: string, answer: string) {
  try {
    if (Buffer.from(token, "base64url").toString("base64url") !== token) return false;
    const [left, right, expires, nonce, signature, ...rest] = Buffer.from(token, "base64url").toString("utf8").split(":");
    if (rest.length || !/^[2-9]$/.test(left) || !/^[2-9]$/.test(right) || !nonce || !signature || !/^\d{1,2}$/.test(answer.trim())) return false;
    const expiration = Number(expires);
    if (!Number.isFinite(expiration) || expiration < Date.now() || expiration > Date.now() + ttl) return false;
    const expected = Buffer.from(sign(`${left}:${right}:${expires}:${nonce}`));
    const received = Buffer.from(signature);
    return expected.length === received.length && timingSafeEqual(expected, received) && Number(answer.trim()) === Number(left) + Number(right);
  } catch {
    return false;
  }
}
